import type { AiCheckContract } from '../contracts/aiCheck.contract';
import type { AiCheckResult } from '@/shared/types';
import { simulateLatency } from './latency';
import { useDemoStore } from '@/stores/demo.store';
import { checkImagesWithGroq, isTestEnv } from '../ai/groqAiCheck';
import { auditImagesWithLocalOnnx } from '../ai/localOnnxDetector';
import { analyzeGarmentImage } from '../ai/garmentVisionExtractor';
import { log } from '@/shared/lib/logger';

export const aiCheckMock: AiCheckContract = {
  async checkImages(files: File[]): Promise<AiCheckResult> {
    // 1. Check demo override first
    const { forceAiResult } = useDemoStore.getState();

    if (forceAiResult === 'fail') {
      await simulateLatency();
      return {
        status: 'flagged',
        score: 48,
        issues: [
          {
            code: 'blurry',
            imageIndex: 0,
            message: 'Image appears out of focus or motion-blurred. Please provide a sharp, well-lit photo.',
          },
        ],
        checkedAt: new Date().toISOString(),
      };
    }

    if (forceAiResult === 'pass') {
      await simulateLatency();
      return {
        status: 'pass',
        score: 96,
        issues: [],
        checkedAt: new Date().toISOString(),
      };
    }

    // 2. Real local ONNX model audit when running in browser
    if (typeof window !== 'undefined' && !isTestEnv() && files.length > 0) {
      try {
        log.info('aiCheck', `Auditing ${files.length} image(s) using local ONNX YOLOv8 defect model`);
        const onnxResult = await auditImagesWithLocalOnnx(files);
        log.info('aiCheck', `Local ONNX audit completed: status=${onnxResult.status}, score=${onnxResult.score}`);
        return onnxResult;
      } catch (err) {
        log.warn('aiCheck', 'Local ONNX audit encountered error, falling back', err);
      }
    }

    // 3. Groq AI quality check when API key is present and not running in Vitest
    const apiKey = import.meta.env['VITE_GROQ_API_KEY'];
    if (apiKey && !isTestEnv() && files.length > 0) {
      try {
        log.info('aiCheck', `Auditing ${files.length} image(s) using Groq Vision API`);
        const result = await checkImagesWithGroq(files);
        log.info('aiCheck', `Groq audit completed with status=${result.status}, score=${result.score}`);
        return result;
      } catch (err) {
        log.warn('aiCheck', 'Groq Vision API failed; falling back to deterministic mock audit', err);
      }
    }

    // 3. Fallback: deterministic check based on filename & count
    await simulateLatency();
    const issues: AiCheckResult['issues'] = [];

    files.forEach((file, idx) => {
      const name = file.name.toLowerCase();
      if (name.includes('blur')) {
        issues.push({ code: 'blurry', imageIndex: idx, message: 'Garment details are blurry.' });
      } else if (name.includes('dark')) {
        issues.push({ code: 'dark', imageIndex: idx, message: 'Insufficient lighting detected.' });
      } else if (name.includes('watermark')) {
        issues.push({ code: 'watermark', imageIndex: idx, message: 'Watermark or brand graphic detected.' });
      } else if (name.includes('stock')) {
        issues.push({ code: 'stock-photo', imageIndex: idx, message: 'Appears to be a catalog stock photo, not physical item.' });
      }
    });

    let detected;
    if (files.length > 0 && typeof window !== 'undefined') {
      try {
        detected = await analyzeGarmentImage(files[0]!);
      } catch {
        // ignore
      }
    }

    if (issues.length > 0) {
      return {
        status: 'flagged',
        score: 55,
        issues,
        checkedAt: new Date().toISOString(),
        detected,
      };
    }

    return {
      status: 'pass',
      score: 88 + (files.length % 10),
      issues: [],
      checkedAt: new Date().toISOString(),
      detected,
    };
  },
};
