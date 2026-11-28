import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { selling as sellingService } from '@/services';
import type { ListingDraftData } from '@/services/contracts/selling.contract';
import type { AiCheckResult } from '@/shared/types';
import { Button, Badge } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { AiPhotoUploader } from '../components/AiPhotoUploader';
import { ListingDetailsStep } from '../components/ListingDetailsStep';
import { ListingPricingStep } from '../components/ListingPricingStep';
import { appraiseGarmentWithVlm, type GarmentAppraisal } from '@/services/ai/vlmAppraiser';
import { ArrowLeft, ArrowRight, Check, AlertTriangle, Layers, Sparkles } from 'lucide-react';

const STEPS = ['Mode', 'Photos & AI', 'Garment Details', 'Pricing & Returns', 'Review & Publish'];
const DRAFT_STORAGE_KEY = 'rt:seller_wizard_draft_v5';

const DEFAULT_DRAFT: ListingDraftData = {
  kind: 'sale',
  title: '',
  description: '',
  category: 'women',
  type: 'dress',
  brand: '',
  size: 'M',
  condition: 'like-new',
  color: '',
  fabric: '',
  price: 0,
  mrp: 0,
  images: [],
  returnPolicyEnabled: true,
  returnWindowDays: 3,
};

export const ListingWizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const { user, setUser } = useAuthStore();
  const [step, setStep] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [aiResult, setAiResult] = useState<AiCheckResult | null>(null);
  const [aiAcknowledged, setAiAcknowledged] = useState(false);
  const [appraisal, setAppraisal] = useState<GarmentAppraisal | null>(null);
  const [appraising, setAppraising] = useState(false);

  const [formData, setFormData] = useState<ListingDraftData>(() => {
    try {
      // Purge any legacy drafts so sellers always start with a clean dropzone
      for (let i = 1; i <= 10; i++) {
        localStorage.removeItem(`rt:seller_wizard_draft_v${i}`);
      }
      localStorage.removeItem('rt:seller_wizard_draft');
    } catch { /* ignore */ }
    return DEFAULT_DRAFT;
  });

  // Ensure clean state on mount
  useEffect(() => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch { /* ignore */ }
  }, []);

  const updateFields = (fields: Partial<ListingDraftData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const handleStartFresh = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setFormData(DEFAULT_DRAFT);
    setAiResult(null);
    setAppraisal(null);
    setStep(0);
    addToast({ type: 'info', message: 'Form cleared. Starting fresh!' });
  };

  const handleNext = async () => {
    if (step === 1) {
      if ((formData.images?.length ?? 0) < 1) {
        addToast({ type: 'error', message: 'Please upload at least 1 photo of your garment to proceed.' });
        return;
      }
      if (aiResult?.status === 'flagged' && !aiAcknowledged) {
        addToast({ type: 'error', message: 'Cannot proceed: Disclose flaws or upload clearer photos before continuing.' });
        return;
      }

      // Run Stage 2 Local VLM Appraisal when advancing from photos
      if (!appraisal && formData.images && formData.images.length > 0) {
        setAppraising(true);
        try {
          const res = await appraiseGarmentWithVlm(formData.images, formData.title);
          setAppraisal(res);
          const detected = aiResult?.detected;
          const fieldsToUpdate: Partial<ListingDraftData> = {
            category: res.category || detected?.detectedCategory || formData.category,
            type: res.type || detected?.detectedType || formData.type,
            size: res.size || formData.size,
            condition: res.condition || detected?.recommendedCondition || formData.condition,
            securityDeposit: res.securityDeposit,
          };
          if (res.title) fieldsToUpdate.title = res.title;
          if (res.brand) fieldsToUpdate.brand = res.brand;
          if (res.color) fieldsToUpdate.color = res.color;
          if (res.fabric) fieldsToUpdate.fabric = res.fabric;
          if (res.mrp > 0) fieldsToUpdate.mrp = res.mrp;
          if (res.resalePrice > 0 && !formData.price) {
            fieldsToUpdate.price = formData.kind === 'rent' ? res.rent3DayPrice : res.resalePrice;
          }
          if (!formData.description) {
            fieldsToUpdate.description = `Authentic pre-loved ${res.title || 'garment'}. Fabric: ${res.fabric || 'Quality blend'}. Carefully maintained and clean. Ready for immediate dispatch.`;
          }
          updateFields(fieldsToUpdate);
          addToast({
            type: 'info',
            message: `AI Identified: ${res.color} ${res.type} (${res.condition}). Details auto-suggested & editable!`,
          });
        } catch {
          // ignore error
        } finally {
          setAppraising(false);
        }
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handlePublish = async () => {
    if (!user) {
      addToast({ type: 'error', message: 'You must be signed in to publish.' });
      return;
    }
    if (aiResult?.status === 'flagged' && !aiAcknowledged) {
      addToast({ type: 'error', message: 'Publish blocked: AI quality audit flagged issues with uploaded photos.' });
      return;
    }
    setPublishing(true);
    try {
      const created = await sellingService.createListing(formData);
      if (user && !user.sellerProfileId) {
        setUser({ ...user, sellerProfileId: created.sellerId });
      }
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      addToast({
        type: 'success',
        message: `✨ Listing "${created.title}" is now LIVE in the marketplace!`,
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('rethread:inventory_updated', { detail: [created] }));
      }
      navigate(`/product/${created.id}`);
    } catch (e: unknown) {
      addToast({ type: 'error', message: e instanceof Error ? e.message : 'Could not publish listing.' });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div data-testid="listing-wizard-page" className="max-w-[800px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">List a Garment</h1>
        </div>
        {(formData.images?.length ?? 0) > 0 && (
          <button
            type="button"
            onClick={handleStartFresh}
            className="text-xs text-muted hover:text-danger underline font-mono transition-colors"
          >
            Clear &amp; Start Fresh
          </button>
        )}
      </div>

      {/* Stepper Progress */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2">
        {STEPS.map((name, i) => (
          <div key={name} className="flex items-center gap-1.5 text-xs">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] ${
              i === step ? 'bg-ink text-paper font-medium' : i < step ? 'bg-ok text-paper' : 'border border-line text-muted'
            }`}>
              {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span className={`hidden sm:inline text-xs ${i === step ? 'text-ink font-medium' : 'text-muted'}`}>{name}</span>
            {i < STEPS.length - 1 && <div className="w-4 h-px bg-line" />}
          </div>
        ))}
      </div>

      {/* Step Contents */}
      <div className="border border-line bg-paper p-6 space-y-6">
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-medium text-ink">Choose Listing Type</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                data-testid="mode-sale-btn"
                onClick={() => updateFields({ kind: 'sale' })}
                className={`p-4 border text-left space-y-1 ${formData.kind === 'sale' ? 'border-ink bg-mist/40' : 'border-line'}`}
              >
                <p className="text-xs font-medium uppercase text-ink">Sell Garment</p>
                <p className="text-[11px] text-muted">Final sale or returns accepted for 8-12% commission.</p>
              </button>
              <button
                type="button"
                data-testid="mode-rent-btn"
                onClick={() => updateFields({ kind: 'rent' })}
                className={`p-4 border text-left space-y-1 ${formData.kind === 'rent' ? 'border-ink bg-mist/40' : 'border-line'}`}
              >
                <p className="text-xs font-medium uppercase text-ink">Rent Garment</p>
                <p className="text-[11px] text-muted">Occasion rental with refundable deposit & 4-stage QC.</p>
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <AiPhotoUploader
            images={formData.images ?? []}
            onChange={(imgs) => updateFields({ images: imgs })}
            aiResult={aiResult}
            onAiResultChange={(res) => {
              setAiResult(res);
              setAiAcknowledged(false);
            }}
            isAcknowledged={aiAcknowledged}
            onAcknowledge={() => setAiAcknowledged(true)}
          />
        )}
        {step === 2 && <ListingDetailsStep data={formData} onChange={updateFields} appraisal={appraisal} />}
        {step === 3 && <ListingPricingStep data={formData} onChange={updateFields} appraisal={appraisal} />}
        {step === 4 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-xs uppercase tracking-wider font-medium text-ink">Review & Confirmation</h3>
            <div className="p-4 bg-mist border border-line space-y-2">
              <div className="flex justify-between font-medium"><span>{formData.title}</span><span className="font-mono">₹{formData.price}</span></div>
              <p className="text-muted">Brand: {formData.brand} · Size: {formData.size} · Mode: {formData.kind?.toUpperCase()}</p>
              {appraisal && (
                <div className="text-[11px] text-muted flex items-center gap-1.5 pt-1 border-t border-line">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>AI Condition Rating: <strong>{appraisal.rating}★ ({appraisal.condition.toUpperCase()})</strong></span>
                </div>
              )}
              {aiResult?.status === 'flagged' ? (
                <div className="p-2 bg-red-100 text-danger flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Photos flagged by AI check.</div>
              ) : (
                <div className="flex items-center gap-1 text-ok"><Badge variant="ok" size="sm">AI Verification Passed</Badge></div>
              )}
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="pt-4 border-t border-line flex items-center justify-between">
          <Button variant="outline" size="sm" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={handleNext}
              isLoading={appraising}
              data-testid="wizard-next-btn"
            >
              <span>{appraising ? 'AI Appraising...' : 'Continue'}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              isLoading={publishing}
              disabled={aiResult?.status === 'flagged'}
              onClick={handlePublish}
              data-testid="wizard-publish-btn"
            >
              <Layers className="w-3.5 h-3.5 mr-1.5" /> Publish Listing
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListingWizardPage;
