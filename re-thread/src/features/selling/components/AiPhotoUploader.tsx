import React, { useState, useRef } from 'react';
import { aiCheck as aiCheckService } from '@/services';
import { uploadToCloudinary } from '@/services/cloudinary/upload';
import { ensureCloudImageUrl } from '@/services/firebase/imageStorage';
import type { AiCheckResult } from '@/shared/types';
import { Badge, Button } from '@/shared/ui';
import { Camera, AlertTriangle, CheckCircle2, RefreshCw, X, Sparkles, Upload, Loader2, Cloud } from 'lucide-react';

export interface AiPhotoUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  aiResult: AiCheckResult | null;
  onAiResultChange: (res: AiCheckResult | null) => void;
  isAcknowledged?: boolean;
  onAcknowledge?: () => void;
}

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&h=800&q=80',
  'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&h=800&q=80',
  'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&h=800&q=80',
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      resolve(URL.createObjectURL(file));
    };
    reader.readAsDataURL(file);
  });
}

export const AiPhotoUploader: React.FC<AiPhotoUploaderProps> = ({
  images,
  onChange,
  aiResult,
  onAiResultChange,
  isAcknowledged,
  onAcknowledge,
}) => {
  const [checking, setChecking] = useState(false);
  const [uploadingCdn, setUploadingCdn] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddSamplePhotos = async () => {
    const updated = [...images, ...SAMPLE_PHOTOS].slice(0, 5);
    onChange(updated);
    await runAiCheck(updated);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    setUploadingCdn(true);
    try {
      // Convert to cloud-hosted HTTPS URLs (Cloudinary or Firebase Storage)
      const convertedUrls = await Promise.all(
        selected.map(async (file, idx) => {
          try {
            const cloudUrl = await uploadToCloudinary(file);
            if (cloudUrl && cloudUrl.startsWith('http')) return cloudUrl;
          } catch (err) {
            console.warn('Cloudinary upload notice, checking Firebase Storage fallback:', err);
          }
          const dataUrl = await fileToDataUrl(file);
          try {
            const firebaseStorageUrl = await ensureCloudImageUrl(dataUrl, 'draft-upload', idx);
            if (firebaseStorageUrl && firebaseStorageUrl.startsWith('http')) return firebaseStorageUrl;
          } catch (e) {
            console.warn('Firebase storage fallback notice:', e);
          }
          return dataUrl;
        })
      );

      const combined = [...images, ...convertedUrls].slice(0, 5);
      onChange(combined);
      await runAiCheck(combined, selected);
    } finally {
      setUploadingCdn(false);
    }
  };

  const handleRemovePhoto = (idx: number) => {
    const next = images.filter((_, i) => i !== idx);
    onChange(next);
    if (next.length === 0) onAiResultChange(null);
  };

  const runAiCheck = async (photos: string[], directFiles?: File[]) => {
    setChecking(true);
    try {
      const filesToInspect = directFiles && directFiles.length > 0
        ? directFiles
        : await Promise.all(
            photos.map(async (src, i) => {
              try {
                const res = await fetch(src);
                const blob = await res.blob();
                return new File([blob], `garment-${i + 1}.jpg`, { type: 'image/jpeg' });
              } catch {
                return new File(['dummy'], `garment-${i + 1}.jpg`, { type: 'image/jpeg' });
              }
            })
          );

      const result = await aiCheckService.checkImages(filesToInspect);
      onAiResultChange(result);
    } catch {
      onAiResultChange(null);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div data-testid="ai-photo-uploader" className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-line">
        <div>
          <h3 className="text-xs uppercase tracking-wider font-medium text-ink flex items-center gap-2">
            <Camera className="w-4 h-4 text-ink" /> Garment Photos (1 to 5 Photos)
          </h3>
          <p className="text-[11px] text-muted mt-0.5">
            Upload clear photos. Front, back, and care label photos help our AI verify authentic condition.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {uploadingCdn ? (
            <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded flex items-center gap-1 border border-purple-200">
              <Loader2 className="w-3 h-3 animate-spin text-purple-600" />
              Processing Images...
            </span>
          ) : (
            <span className="text-[10px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded flex items-center gap-1 border border-blue-200">
              <Cloud className="w-3 h-3 text-blue-600" />
              Cloud Storage & CDN
            </span>
          )}
          <span className="text-xs font-mono text-muted">{images.length}/5 uploaded</span>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        multiple
        accept="image/*"
        className="hidden"
      />

      {/* When Empty: Prominent Upload Box */}
      {images.length === 0 ? (
        <div className="border-2 border-dashed border-line hover:border-ink p-8 text-center bg-mist/20 transition-colors space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-paper border border-line flex items-center justify-center">
            <Upload className="w-6 h-6 text-ink" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-ink">Upload Your Garment Photos</p>
            <p className="text-[11px] text-muted mt-0.5">From your phone, computer, or camera (PNG, JPG, WebP)</p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              data-testid="upload-photos-btn"
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              <span>Choose Photos</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSamplePhotos}
              data-testid="add-sample-photos-btn"
            >
              <span>Or Load Demo Samples</span>
            </Button>
          </div>
        </div>
      ) : (
        /* When Photos Present: Thumbnail Grid */
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {images.map((img, idx) => (
            <div key={idx} className="relative aspect-[3/4] bg-mist border border-line overflow-hidden group">
              <img
                src={img}
                alt={`Garment photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemovePhoto(idx)}
                data-testid={`remove-photo-btn-${idx}`}
                className="absolute top-1 right-1 w-5 h-5 bg-ink text-paper rounded-full flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
                title="Remove photo"
              >
                <X className="w-3 h-3" />
              </button>
              <span className="absolute bottom-1 left-1 text-[9px] font-mono bg-paper/90 px-1 border border-line">
                Photo {idx + 1}
              </span>
            </div>
          ))}

          {images.length < 5 && (
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                data-testid="upload-more-photos-btn"
                className="aspect-[3/4] border-2 border-dashed border-line hover:border-ink flex flex-col items-center justify-center gap-1.5 p-3 text-center transition-colors bg-mist/20 cursor-pointer"
              >
                <Upload className="w-5 h-5 text-ink" />
                <span className="text-[11px] text-ink font-medium">+ Add More</span>
                <span className="text-[9px] text-muted">{5 - images.length} slots left</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* AI Check Trigger */}
      {images.length >= 1 && (
        <div className="pt-2 flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={checking}
            onClick={() => runAiCheck(images)}
            data-testid="run-ai-check-btn"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-ink" />
            <span>{aiResult ? 'Re-Run Local AI Verification' : 'Run Local AI Verification'}</span>
          </Button>
          {checking && <span className="text-xs text-muted font-mono flex items-center gap-1.5"><RefreshCw className="w-3 h-3 animate-spin" /> Running ONNX YOLOv8 defect & quality inference...</span>}
        </div>
      )}

      {/* AI Result Card */}
      {aiResult && (
        <div
          data-testid="ai-check-result"
          className={`p-4 border text-xs space-y-2 ${
            aiResult.status === 'pass' ? 'border-ok/40 bg-green-50/50' : 'border-danger/40 bg-red-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {aiResult.status === 'pass' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-ok" />
                  <span className="font-medium text-ink uppercase tracking-wider">AI Quality Check Passed</span>
                  <Badge variant="ok" size="sm">Score: {aiResult.score}%</Badge>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-danger" />
                  <span className="font-medium text-ink uppercase tracking-wider">AI Check Flagged Issues</span>
                  <Badge variant="danger" size="sm">Score: {aiResult.score}%</Badge>
                </>
              )}
            </div>
            <span className="text-[10px] font-mono text-muted">Local ONNX YOLOv8 Active</span>
          </div>

          {aiResult.status === 'pass' ? (
            <div className="space-y-1">
              <p className="text-[11px] text-muted">
                Garment fabric condition, lighting, and optical sharpness verified on-device. No severe flaws found.
              </p>
              {aiResult.issues.length > 0 && (
                <div className="pt-1.5 border-t border-ok/20">
                  <span className="text-[10px] uppercase tracking-wider text-muted font-mono">Suggestions for best buyer response:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-muted mt-0.5">
                    {aiResult.issues.map((issue, i) => (
                      <li key={i}>{issue.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-medium text-danger">The following items require attention:</p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-danger">
                {aiResult.issues.map((issue, i) => (
                  <li key={i}>{issue.message}</li>
                ))}
              </ul>
              {onAcknowledge && (
                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isAcknowledged}
                      onChange={onAcknowledge}
                      data-testid="ai-acknowledge-checkbox"
                    />
                    <span className="text-[11px] text-muted">
                      I acknowledge these items and have disclosed them honestly in the garment description.
                    </span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* AI Identified Attributes: Color, Stains, Type, Fabric */}
          {aiResult.detected && (
            <div className="mt-3 pt-3 border-t border-line/60 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>AI Vision Identified Attributes</span>
                <span className="text-[10px] font-normal text-muted lowercase">(editable in Step 3)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-paper/90 border border-line rounded flex items-center justify-between">
                  <span className="text-muted">Detected Color:</span>
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20"
                      style={{ backgroundColor: aiResult.detected.primaryColor?.hex || '#111' }}
                    />
                    {aiResult.detected.secondaryColor
                      ? `${aiResult.detected.primaryColor?.name} & ${aiResult.detected.secondaryColor?.name}`
                      : aiResult.detected.primaryColor?.name || 'Multi-Color'}
                  </span>
                </div>
                <div className="p-2 bg-paper/90 border border-line rounded flex items-center justify-between">
                  <span className="text-muted">Garment Type:</span>
                  <span className="font-medium text-ink capitalize">
                    {aiResult.detected.detectedType} ({aiResult.detected.detectedCategory})
                  </span>
                </div>
                <div className="p-2 bg-paper/90 border border-line rounded flex items-center justify-between col-span-1 sm:col-span-2">
                  <span className="text-muted">Stain & Cleanliness Audit:</span>
                  <span className={`font-medium flex items-center gap-1 ${aiResult.detected.stainAnalysis?.hasStain ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {aiResult.detected.stainAnalysis?.hasStain ? (
                      <>⚠️ {aiResult.detected.stainAnalysis?.description}</>
                    ) : (
                      <>✨ 100% Clean — No stains or marks detected</>
                    )}
                  </span>
                </div>
                <div className="p-2 bg-paper/90 border border-line rounded flex items-center justify-between col-span-1 sm:col-span-2">
                  <span className="text-muted">Suggested Fabric:</span>
                  <span className="font-medium text-ink">{aiResult.detected.suggestedFabric}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
