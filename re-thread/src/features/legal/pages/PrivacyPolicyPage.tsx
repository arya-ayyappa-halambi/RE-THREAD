import React from 'react';
import { Shield, Lock, Eye, FileText, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div id="privacy" className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-10 text-left scroll-mt-28">
      <div className="space-y-3 border-b border-line pb-6">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
        </Link>
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-ok" /> Legal Documentation
        </span>
        <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-wide text-ink">
          Privacy Policy
        </h1>
        <p className="text-xs text-muted font-mono">
          Last Updated: November 2026 · Governing RE-Thread Circular Fashion Platform
        </p>
      </div>

      <div className="prose prose-sm max-w-none text-xs text-muted leading-relaxed space-y-8 font-sans">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <Lock className="w-4 h-4 text-ink" /> 1. Overview & Commitment
          </h2>
          <p>
            RE-Thread Technologies Inc. (&quot;RE-Thread&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates a circular peer-to-peer fashion marketplace committed to transparency, local Bengaluru closet sharing, and circular garment reuse. We respect your privacy and handle all personal information with strict security and confidentiality.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <Eye className="w-4 h-4 text-ink" /> 2. Information We Collect
          </h2>
          <div className="space-y-2">
            <p>
              <strong className="text-ink">A. Account Credentials:</strong> When you register, we collect your verified email, display name, mobile phone number for OTP delivery confirmation, and password hashes. We do NOT store plain-text passwords.
            </p>
            <p>
              <strong className="text-ink">B. Address & Geolocation:</strong> To facilitate local courier pickups and secure neighborhood drop-offs across Bengaluru (e.g. Indiranagar, Koramangala, Jayanagar), we collect delivery addresses, pincodes, and browser-consented geolocation coordinates.
            </p>
            <p>
              <strong className="text-ink">C. Garment Photography & AI Inspection Data:</strong> Uploaded seller photographs are processed client-side by our on-device computer vision engine and mirrored to encrypted cloud storage (Cloudinary CDN / Firebase Storage) to verify garment authenticity and physical condition.
            </p>
            <p>
              <strong className="text-ink">D. Transactions & Payouts:</strong> Rental deposits, garment purchases, and seller earnings are processed via PCI-DSS compliant payment gateways (Stripe / Razorpay). RE-Thread never stores credit card or debit card numbers on our servers.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <FileText className="w-4 h-4 text-ink" /> 3. How We Use Your Data
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Matching buyers and renters with nearby sellers to minimize transit carbon emissions.</li>
            <li>Enabling automated AI visual defect screening and condition benchmarking.</li>
            <li>Issuing automated courier labels and tracking physical garment transit.</li>
            <li>Preventing marketplace fraud, unverified listings, and unauthorized duplicate accounts.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-ink" /> 4. Zero Data Selling & Third-Party Sharing
          </h2>
          <p>
            We adhere to a strict zero-monetization policy on personal data. We do NOT sell, rent, or trade your personal information, browsing history, or closet inventory to third-party ad networks or data brokers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">5. Security & Two-Factor Authentication (2FA)</h2>
          <p>
            Seller accounts and high-value transactions are protected with Time-based One-Time Password (TOTP) two-factor authentication compatible with Google Authenticator and Authy. Your Base32 secret keys are encrypted client-side.
          </p>
        </section>

        <section className="space-y-3 pt-4 border-t border-line">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">6. Contact & Grievance Officer</h2>
          <p>
            For data deletion requests, privacy questions, or platform grievances, reach our Data Protection Officer at:
          </p>
          <div className="p-4 bg-mist border border-line font-mono text-xs text-ink space-y-1">
            <p>Grievance Officer: Data Governance Team</p>
            <p>Email: privacy@re-thread.in</p>
            <p>Office: 12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038</p>
          </div>
        </section>
      </div>
    </div>
  );
};
