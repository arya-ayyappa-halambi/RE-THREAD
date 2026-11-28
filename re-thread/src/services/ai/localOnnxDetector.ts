/**
 * Local ONNX Runtime Web Garment Defect & Quality Detector
 * Runs the exported YOLOv8 nano model directly in the browser via WebAssembly / WebGL.
 */
import * as ort from 'onnxruntime-web';
import type { AiCheckResult } from '@/shared/types';
import { log } from '@/shared/lib/logger';
import { analyzeGarmentImage, type GarmentVisionAnalysis } from './garmentVisionExtractor';

const MODEL_PATH = '/models/garment_defect_detector.onnx';
let sessionPromise: Promise<ort.InferenceSession | null> | null = null;

// Initialize WASM paths if needed
try {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.simd = true;
} catch {
  // Ignore in environments without worker support
}

async function getSession(): Promise<ort.InferenceSession | null> {
  if (sessionPromise) return sessionPromise;

  sessionPromise = (async () => {
    try {
      log.info('onnx', `Loading local ONNX defect detector from ${MODEL_PATH}...`);
      const session = await ort.InferenceSession.create(MODEL_PATH, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
      log.info('onnx', 'ONNX defect detector loaded successfully.');
      return session;
    } catch (err) {
      log.warn('onnx', 'Failed to load local ONNX model, using fallback inspection', err);
      return null;
    }
  })();

  return sessionPromise;
}

export interface DefectBox {
  label: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x1, y1, x2, y2] normalized 0..1
}

export interface ImageAnalysis {
  isBlurry: boolean;
  isDark: boolean;
  isNonGarmentDocument: boolean;
  sharpnessScore: number;
  brightness: number;
  defects: DefectBox[];
}

/**
 * Preprocesses an image Element or URL to a normalized 640x640 float32 Tensor [1, 3, 640, 640]
 */
async function preprocessImage(imageSource: string | File): Promise<{ tensor: ort.Tensor; analysis: ImageAnalysis } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);

      // Draw resized image
      ctx.drawImage(img, 0, 0, 640, 640);
      const imgData = ctx.getImageData(0, 0, 640, 640);
      const data = imgData.data;

      // Fast image statistics: Brightness, color variance & Laplacian-like edge variance (sharpness)
      let sumLuma = 0;
      let edgeSum = 0;
      let whitePixelCount = 0;
      let blackPixelCount = 0;
      let saturationSum = 0;
      const totalPixels = 640 * 640;
      const red = new Float32Array(totalPixels);
      const green = new Float32Array(totalPixels);
      const blue = new Float32Array(totalPixels);

      for (let i = 0; i < totalPixels; i++) {
        const r = data[i * 4]!;
        const g = data[i * 4 + 1]!;
        const b = data[i * 4 + 2]!;

        // White or near-white (background of documents, screenshots)
        if (r > 230 && g > 230 && b > 230) whitePixelCount++;
        // Pure black or near-black (text or dark mode screenshots)
        if (r < 25 && g < 25 && b < 25) blackPixelCount++;

        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        saturationSum += (maxC - minC);

        // Normalize RGB to 0..1 for YOLO
        red[i] = r / 255.0;
        green[i] = g / 255.0;
        blue[i] = b / 255.0;

        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        sumLuma += luma;

        // Quick edge check
        if (i > 640 && i < 640 * 639) {
          const prevLuma = 0.299 * data[(i - 1) * 4]! + 0.587 * data[(i - 1) * 4 + 1]! + 0.114 * data[(i - 1) * 4 + 2]!;
          edgeSum += Math.abs(luma - prevLuma);
        }
      }

      const avgBrightness = sumLuma / totalPixels;
      const avgEdge = edgeSum / (640 * 638);
      const avgSaturation = saturationSum / totalPixels;
      const whiteRatio = whitePixelCount / totalPixels;
      const blackRatio = blackPixelCount / totalPixels;

      // Realistic thresholds for apparel vs document/text screenshots
      const isDark = avgBrightness < 20;
      // Garments against studio/plain backgrounds naturally have low whole-image edge gradient; threshold calibrated for fabric
      const isBlurry = avgEdge < 0.55;
      const sharpnessScore = Math.min(99, Math.max(35, Math.round(Math.min(avgEdge / 1.1, 1) * 55 + 44)));

      // Reject non-garment document or text screenshot:
      // High proportion of solid white/black and very low color saturation (typical of text documents or terminal/editor screenshots)
      const isNonGarmentDocument = (whiteRatio > 0.65 || blackRatio > 0.70 || (whiteRatio + blackRatio > 0.82)) && avgSaturation < 20;

      // Pack planar [1, 3, 640, 640]
      const floatData = new Float32Array(3 * 640 * 640);
      floatData.set(red, 0);
      floatData.set(green, 640 * 640);
      floatData.set(blue, 2 * 640 * 640);

      const tensor = new ort.Tensor('float32', floatData, [1, 3, 640, 640]);
      resolve({
        tensor,
        analysis: {
          isBlurry,
          isDark,
          isNonGarmentDocument,
          sharpnessScore,
          brightness: Math.round(avgBrightness),
          defects: [],
        },
      });
    };

    img.onerror = () => resolve(null);

    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else {
      img.src = URL.createObjectURL(imageSource);
    }
  });
}

/**
 * Parses YOLOv8 output tensor [1, 6, 8400]
 * Format: [x_center, y_center, w, h, class0_score, class1_score]
 */
function parseYoloOutput(output: ort.Tensor): DefectBox[] {
  const data = output.data as Float32Array;
  const numAnchors = 8400;
  const defects: DefectBox[] = [];

  for (let i = 0; i < numAnchors; i++) {
    const defectScore = data[4 * numAnchors + i] ?? 0;
    // Class 0 = Defect (stain, rip, hole)
    if (defectScore > 0.35) {
      const xc = data[0 * numAnchors + i]! / 640;
      const yc = data[1 * numAnchors + i]! / 640;
      const w = data[2 * numAnchors + i]! / 640;
      const h = data[3 * numAnchors + i]! / 640;

      defects.push({
        label: 'Fabric Defect / Stain',
        confidence: Math.round(defectScore * 100),
        bbox: [Math.max(0, xc - w / 2), Math.max(0, yc - h / 2), Math.min(1, xc + w / 2), Math.min(1, yc + h / 2)],
      });
    }
  }

  // Return top 3 strongest defects
  return defects.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
}

/**
 * Audits uploaded garment images with the local ONNX defect detector.
 */
export async function auditImagesWithLocalOnnx(sources: (string | File)[]): Promise<AiCheckResult> {
  const session = await getSession();
  const issues: AiCheckResult['issues'] = [];
  let scoreTotal = 100;

  for (let idx = 0; idx < sources.length; idx++) {
    const src = sources[idx]!;
    const processed = await preprocessImage(src);
    if (!processed) continue;

    const { tensor, analysis } = processed;

    // 1. Check non-garment document or text screenshot
    if (analysis.isNonGarmentDocument) {
      issues.push({
        code: 'not_clothing' as any,
        imageIndex: idx,
        message: `Photo ${idx + 1} appears to be a document or non-garment screenshot. Please upload clear photos of an actual clothing item.`,
      });
      scoreTotal -= 50;
    }

    // 2. Check blur and lighting
    if (analysis.isBlurry) {
      issues.push({
        code: 'blurry',
        imageIndex: idx,
        message: `Photo ${idx + 1} is blurry (Sharpness: ${analysis.sharpnessScore}%). Hold camera steady in good lighting.`,
      });
      scoreTotal -= 20;
    }

    if (analysis.isDark) {
      issues.push({
        code: 'dark',
        imageIndex: idx,
        message: `Photo ${idx + 1} is too dim (Brightness: ${analysis.brightness}/255). Ensure clear, natural light.`,
      });
      scoreTotal -= 15;
    }

    // 3. Run ONNX Inference for fabric defects
    if (session) {
      try {
        const inputName = session.inputNames[0] ?? 'images';
        const results = await session.run({ [inputName]: tensor });
        const outputName = session.outputNames[0] ?? 'output0';
        const outputTensor = results[outputName];
        if (outputTensor) {
          const defects = parseYoloOutput(outputTensor);
          if (defects.length > 0) {
            const top = defects[0]!;
            issues.push({
              code: 'defective' as unknown as 'blurry',
              imageIndex: idx,
              message: `Photo ${idx + 1}: ${top.label} detected with ${top.confidence}% confidence. Please disclose flaw or re-photograph.`,
            });
            scoreTotal -= 25;
          }
        }
      } catch (err) {
        log.warn('onnx', `Inference failed on photo ${idx + 1}`, err);
      }
    }
  }

  // 4. Run Computer Vision Attribute & Stain Analysis on primary garment photo
  let vision: GarmentVisionAnalysis | undefined;
  if (sources.length > 0) {
    try {
      vision = await analyzeGarmentImage(sources[0]!);
      if (vision.stainAnalysis.hasStain) {
        issues.push({
          code: 'defective' as any,
          imageIndex: 0,
          message: vision.stainAnalysis.description,
        });
        scoreTotal -= 20;
      }
    } catch (e) {
      log.warn('onnx', 'Garment vision analysis error', e);
    }
  }

  const finalScore = Math.max(20, Math.min(98, scoreTotal));
  const isFlagged = issues.length > 0 && finalScore < 80;

  return {
    status: isFlagged ? 'flagged' : 'pass',
    score: finalScore,
    issues,
    checkedAt: new Date().toISOString(),
    detected: vision,
  };
}
