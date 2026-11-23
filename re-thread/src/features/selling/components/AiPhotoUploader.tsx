import React, { useState } from 'react';
import { aiCheck as aiCheckService } from '@/services';
import type { AiCheckResult } from '@/shared/types';
import { Badge, Button } from '@/shared/ui';
import { Camera, AlertTriangle, CheckCircle2, RefreshCw, X, Sparkles } from 'lucide-react';

export interface AiPhotoUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  aiResult: AiCheckResult | null;
  onAiResultChange: (res: AiCheckResult | null) => void;
}

const SAMPLE_PHOTOS = [
  '/mock/kurta.jpg',
  '/mock/kurta-back.jpg',
  '/mock/kurta-tag.jpg',
];

export const AiPhotoUploader: React.FC<AiPhotoUploaderProps> = ({
  images,
  onChange,
  aiResult,
  onAiResultChange,
}) => {
  const [checking, setChecking] = useState(false);

  const handleAddSamplePhotos = async () => {
    const updated = [...images, ...SAMPLE_PHOTOS].slice(0, 5);
    onChange(updated);
    await runAiCheck(updated);
  };

  const handleRemovePhoto = (idx: number) => {
    const next = images.filter((_, i) => i !== idx);
    onChange(next);
    if (next.length < 3) onAiResultChange(null);
  };

  const runAiCheck = async (photos: string[]) => {
    setChecking(true);
    try {
      // Create mock file representations to feed to aiCheckService
      const mockFiles = photos.map((_, i) => new File(['dummy'], `garment-${i + 1}.jpg`, { type: 'image/jpeg' }));
      const result = await aiCheckService.checkImages(mockFiles);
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
            <Camera className="w-4 h-4 text-ink" /> Garment Photos (Min 3 Required)
          </h3>
          <p className="text-[11px] text-muted mt-0.5">
            Clear front, back, and care label photos help our AI verify authentic condition.
          </p>
        </div>
        <span className="text-xs font-mono text-muted">{images.length}/5 uploaded</span>
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {images.map((img, idx) => (
          <div key={idx} className="relative aspect-[3/4] bg-mist border border-line overflow-hidden group">
            <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemovePhoto(idx)}
              data-testid={`remove-photo-btn-${idx}`}
              className="absolute top-1 right-1 w-5 h-5 bg-ink text-paper rounded-full flex items-center justify-center opacity-80 hover:opacity-100"
            >
              <X className="w-3 h-3" />
            </button>
            <span className="absolute bottom-1 left-1 text-[9px] font-mono bg-paper/90 px-1 border border-line">
              Photo {idx + 1}
            </span>
          </div>
        ))}

        {images.length < 5 && (
          <button
            type="button"
            onClick={handleAddSamplePhotos}
            data-testid="add-sample-photos-btn"
            className="aspect-[3/4] border-2 border-dashed border-line hover:border-ink flex flex-col items-center justify-center gap-1.5 p-3 text-center transition-colors bg-mist/20"
          >
            <Camera className="w-5 h-5 text-muted" />
            <span className="text-[11px] text-ink font-medium">Add Photos</span>
            <span className="text-[9px] text-muted">Demo quick-add</span>
          </button>
        )}
      </div>

      {/* AI Check Trigger */}
      {images.length >= 3 && (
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
            <span>{aiResult ? 'Re-Run AI Quality Audit' : 'Run AI Quality Audit'}</span>
          </Button>
          {checking && <span className="text-xs text-muted font-mono flex items-center gap-1.5"><RefreshCw className="w-3 h-3 animate-spin" /> Inspecting sharpness, lighting & tags...</span>}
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
                  <span className="font-medium text-danger uppercase tracking-wider">Fix These Photos (Flagged)</span>
                  <Badge variant="danger" size="sm">Score: {aiResult.score}%</Badge>
                </>
              )}
            </div>
            <span className="text-[10px] font-mono text-muted">Verified by DeepMind Vision</span>
          </div>

          {aiResult.status === 'flagged' && aiResult.issues.length > 0 && (
            <div className="pt-2 border-t border-danger/20 space-y-1">
              <p className="font-medium text-danger text-[11px] uppercase tracking-wider">Issues to Fix:</p>
              <ul className="list-disc pl-5 space-y-0.5 text-ink">
                {aiResult.issues.map((issue, i) => (
                  <li key={i} data-testid={`ai-issue-${issue.code}`}>
                    <span className="font-medium capitalize">{issue.code.replace('-', ' ')}:</span> {issue.message}
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-muted pt-1">
                Note: Flagged photos prevent listing publication. Please upload clearer photos to proceed.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
