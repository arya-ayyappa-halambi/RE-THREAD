import React from 'react';
import { Sparkles, Cpu, Users, AlertTriangle, CheckCircle2, ShieldCheck, ArrowLeft, Layers, Microscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';

export const VerificationStandardsPage: React.FC = () => {
  return (
    <div id="verification" className="max-w-[960px] mx-auto px-4 sm:px-6 py-12 space-y-12 text-left scroll-mt-28">
      {/* Header */}
      <div className="space-y-3 border-b border-line pb-6">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-widest text-purple-700 bg-purple-100 px-2 py-0.5 rounded font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-purple-600" /> AI Verification Architecture
          </span>
          <span className="text-[11px] font-mono text-muted">v2.4 Technical Specification</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-wide text-ink">
          RE-Thread Verification Standards
        </h1>
        <p className="text-xs sm:text-sm text-muted leading-relaxed font-serif max-w-[750px]">
          How our on-device computer vision models, Multimodal Vision-Language Models (VLM), and Human-In-The-Loop (HITL) physical inspection protect buyers and sellers in Bengaluru’s circular economy.
        </p>
      </div>

      {/* 1. Which AI Models Are Being Used */}
      <section id="ai-architecture" className="space-y-6 scroll-mt-28">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-ink" />
          <h2 className="text-base uppercase tracking-wider font-semibold text-ink">
            1. The AI Model Pipeline: What Models Power RE-Thread?
          </h2>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          RE-Thread does not rely on a single static check. We operate a multi-stage visual verification pipeline designed for real-time edge processing and high accuracy:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-line bg-paper space-y-2.5">
            <span className="font-mono text-[11px] text-purple-700 uppercase font-semibold block">Stage 1: Client-Side ONNX YOLOv8</span>
            <h3 className="text-xs font-medium text-ink">Defect & Flaw Localization</h3>
            <p className="text-[11px] text-muted leading-relaxed">
              A quantized lightweight YOLOv8 object detection model runs locally in your browser via ONNX Runtime Web. It scans uploaded garment photos for tears, moth holes, severe localized fraying, and non-garment document uploads in under 400ms without sending raw camera photos to external servers.
            </p>
          </div>

          <div className="p-4 border border-line bg-paper space-y-2.5">
            <span className="font-mono text-[11px] text-purple-700 uppercase font-semibold block">Stage 2: Chromatic Vision Extractor</span>
            <h3 className="text-xs font-medium text-ink">Color Swatch & Cleanliness Audit</h3>
            <p className="text-[11px] text-muted leading-relaxed">
              Our HTML5 Canvas HSL & multi-block matrix analyzes lighting gradients and fabric chromaticity. Crucially, it differentiates natural drape fold shadows (which preserve base hue) from real stains (food, grease, bleach) which produce chromatic disparity (ΔHue &gt; 40°).
            </p>
          </div>

          <div className="p-4 border border-line bg-paper space-y-2.5">
            <span className="font-mono text-[11px] text-purple-700 uppercase font-semibold block">Stage 3: Multimodal Vision LLM</span>
            <h3 className="text-xs font-medium text-ink">Llama-3.2-Vision / Local VLM</h3>
            <p className="text-[11px] text-muted leading-relaxed">
              High-resolution primary photos undergo deep visual appraisal via Groq-accelerated Llama-3.2-Vision (and offline deterministic vision fallback). The model assesses garment silhouette, necklines (crewneck vs mandarin collar), fabric weave, and suggests competitive market pricing.
            </p>
          </div>
        </div>
      </section>

      {/* 2. The Human-in-the-Loop (HITL) Advantage */}
      <section className="space-y-6 pt-6 border-t border-line">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-ink" />
          <h2 className="text-base uppercase tracking-wider font-semibold text-ink">
            2. The Human-in-the-Loop (HITL) Advantage: Why AI Alone is Not Enough
          </h2>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          In circular fashion, no algorithm can replace the nuanced tactile experience of touching raw silk, checking lining stitching, or verifying seam integrity. RE-Thread marries AI speed with human accountability:
        </p>

        <div className="space-y-4">
          <div className="p-4 border border-line bg-mist/40 space-y-2">
            <h3 className="text-xs font-medium text-ink flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-ok" /> Complete Seller Discretion & 100% Editable Pre-fills
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              When our AI extracts attributes (fabric composition, brand name, condition rating, suggested selling price), it does <strong>not</strong> lock the listing. The seller has 100% granular editing control to customize every field, disclose unique vintage provenance, and adjust pricing before publishing.
            </p>
          </div>

          <div className="p-4 border border-line bg-mist/40 space-y-2">
            <h3 className="text-xs font-medium text-ink flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-ok" /> Ground-Truth Physical Handover Inspection
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              For local peer handovers and courier bookings in Bengaluru, buyers receive a mandatory <strong>3-Day Fit & Inspection Window</strong>. If an item arrives smelling of tobacco, having undisclosed zipper stiffness, or altered hems that a 2D camera couldn’t capture, the buyer is protected with full escrow refund guarantees.
            </p>
          </div>

          <div className="p-4 border border-line bg-mist/40 space-y-2">
            <h3 className="text-xs font-medium text-ink flex items-center gap-2">
              <Microscope className="w-4 h-4 text-ok" /> Community-Curated Quality Thresholds
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Sellers build authentic trust scores and boutique reputations over time. High-performing community closets earn our &quot;Verified Curator&quot; badge, while suspicious behavior triggers manual peer review by RE-Thread administrators.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Current Limitations of Free-Tier AI Models */}
      <section className="space-y-6 pt-6 border-t border-line">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h2 className="text-base uppercase tracking-wider font-semibold text-ink">
            3. Transparency: Current Limitations of the Free-Tier AI Model
          </h2>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          Because RE-Thread currently operates on free-tier and client-side browser AI infrastructure to keep marketplace fees low for our Bengaluru community, users should understand the technical boundaries:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 border border-amber-200 bg-amber-50/50 space-y-2">
            <span className="font-mono text-[10px] text-amber-800 uppercase font-semibold">1. Resolution Downsampling & Edge Memory</span>
            <p className="text-muted text-[11px] leading-relaxed">
              High-resolution 48MP smartphone photos are resized to 320×320 (for canvas analysis) and 640×640 (for ONNX inference) to prevent browser memory crashes on mobile devices. Microscopic fabric thread pulls or millimeter-sized pinholes may escape detection.
            </p>
          </div>

          <div className="p-4 border border-amber-200 bg-amber-50/50 space-y-2">
            <span className="font-mono text-[10px] text-amber-800 uppercase font-semibold">2. Rate Limits & Network Latency</span>
            <p className="text-muted text-[11px] leading-relaxed">
              Free-tier vision API endpoints enforce strict concurrency limits (approx. 30 requests/minute). During peak drop hours, listings fall back to our deterministic on-device canvas inspection to ensure zero latency for sellers.
            </p>
          </div>

          <div className="p-4 border border-amber-200 bg-amber-50/50 space-y-2">
            <span className="font-mono text-[10px] text-amber-800 uppercase font-semibold">3. Brocade & Texture Complexity</span>
            <p className="text-muted text-[11px] leading-relaxed">
              Intricate Indian textiles like Banarasi brocade, metallic zari borders, and crinkled Chanderi silk possess high natural surface variance that can occasionally mimic localized stains. We continuously fine-tune our chromatic filters to accommodate ethnic textiles.
            </p>
          </div>

          <div className="p-4 border border-amber-200 bg-amber-50/50 space-y-2">
            <span className="font-mono text-[10px] text-amber-800 uppercase font-semibold">4. Studio Lighting vs. Yellow Indoor Lamps</span>
            <p className="text-muted text-[11px] leading-relaxed">
              Photos taken under warm tungsten 2700K home lighting can cast heavy amber casts that skew color classification. We recommend photographing all garments in indirect morning sunlight against a plain wall for maximum accuracy.
            </p>
          </div>
        </div>
      </section>

      {/* Summary Footer */}
      <div className="p-6 border border-line bg-mist space-y-3">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-ink flex items-center gap-2">
          <Layers className="w-4 h-4 text-ink" /> The Verdict: Continuous Innovation for Circular Fashion
        </h3>
        <p className="text-xs text-muted leading-relaxed">
          By combining accessible, privacy-preserving AI with transparent seller disclosures and a rock-solid 3-day buyer return guarantee, RE-Thread delivers a trustworthy, frictionless platform for circular fashion across Bengaluru.
        </p>
        <div className="pt-2">
          <Link
            to={ROUTES.SELL_NEW}
            className="inline-block bg-ink text-paper px-4 py-2 text-xs font-mono uppercase tracking-wider hover:bg-ink-soft transition-colors"
          >
            List a Garment with AI Verification
          </Link>
        </div>
      </div>
    </div>
  );
};
