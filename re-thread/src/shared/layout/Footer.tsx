import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { ArrowRight, Check, Mail } from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { addToast } = useUIStore();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribed(true);
    addToast({
      type: 'success',
      message: 'Subscribed to early drop updates!',
    });
  };

  return (
    <footer className="bg-mist border-t border-line text-ink pt-12 pb-24 md:pb-12 select-none" data-testid="footer-section">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-line text-left">
          {/* Column 1: Account */}
          <div className="md:col-span-3 lg:col-span-2">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Account
            </h4>
            <ul className="space-y-2.5 text-xs text-muted">
              <li>
                <Link to={`${ROUTES.AUTH}#auth`} className="hover:text-ink transition-colors">
                  Log In / Sign Up
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.ORDERS}#orders`} className="hover:text-ink transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.RENTALS}#rentals`} className="hover:text-ink transition-colors">
                  My Rentals
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.WISHLIST}#wishlist`} className="hover:text-ink transition-colors">
                  Saved Items
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Company & Stories */}
          <div className="md:col-span-3 lg:col-span-3">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs text-muted">
              <li>
                <Link to={`${ROUTES.STORIES}?tag=Impact#stories`} className="hover:text-ink transition-colors">
                  Our Impact &amp; Sustainability
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.STORIES}#stories`} className="hover:text-ink transition-colors">
                  Editorial Stories
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.SELL}#sell`} className="hover:text-ink transition-colors">
                  Sell On RE-thread
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.SELLER_DASHBOARD}#seller`} className="hover:text-ink transition-colors">
                  Seller Hub &amp; Boutique Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Get Help (Fixed & Fully Functional with Section Anchors) */}
          <div className="md:col-span-3 lg:col-span-3">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Get Help
            </h4>
            <ul className="space-y-2.5 text-xs text-muted">
              <li>
                <Link to={`${ROUTES.SUPPORT}#faq`} className="hover:text-ink transition-colors">
                  Help Center &amp; FAQ
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.TERMS}#return-policy`} className="hover:text-ink transition-colors">
                  Return Policy (3-Day Fit Guarantee)
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.TERMS}#rental-terms`} className="hover:text-ink transition-colors">
                  Rental Terms &amp; Security Escrow
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.VERIFICATION_STANDARDS}#ai-architecture`} className="hover:text-ink transition-colors">
                  AI Verification Architecture
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.SUPPORT_NEW}#grievance`} className="hover:text-ink transition-colors">
                  Report a Grievance (Resolution Center)
                </Link>
              </li>
              <li className="pt-1">
                <a
                  href="mailto:hello@re-thread.in"
                  className="inline-flex items-center gap-1.5 text-ink hover:underline font-mono text-[11px]"
                >
                  <Mail className="w-3.5 h-3.5 text-muted" /> hello@re-thread.in
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter Email Capture */}
          <div className="md:col-span-3 lg:col-span-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-ink mb-2">
              Stay in the loop
            </h4>
            <p className="text-xs text-muted mb-4 leading-relaxed">
              Sign up for curated drop announcements, vintage previews, and Bengaluru community swap events.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 p-3 bg-paper border border-line text-xs text-ok">
                <Check className="h-4 w-4" />
                <span>You are on the list for early drop notifications.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  data-testid="footer-email-input"
                  className="flex-1 bg-paper border border-line rounded-none px-3.5 py-2.5 text-xs focus:outline-none focus:border-ink placeholder:text-muted"
                />
                <button
                  type="submit"
                  data-testid="footer-email-submit"
                  aria-label="Subscribe"
                  className="bg-ink text-paper px-4 py-2.5 hover:bg-ink-soft transition-colors flex items-center justify-center rounded-none"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
            <p className="text-[11px] text-muted mt-2 font-mono">
              Bengaluru, Karnataka · Peer-to-Peer Wardrobes
            </p>
          </div>
        </div>

        {/* Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <Link to={`${ROUTES.PRIVACY}#privacy`} className="hover:text-ink transition-colors">
              Privacy Policy
            </Link>
            <Link to={`${ROUTES.TERMS}#terms`} className="hover:text-ink transition-colors">
              Terms of Service
            </Link>
            <Link to={`${ROUTES.VERIFICATION_STANDARDS}#verification`} className="hover:text-ink transition-colors">
              Verification Standards
            </Link>
            <Link to={`${ROUTES.STORIES}#stories`} className="hover:text-ink transition-colors">
              Circular Stories
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span>© 2026 RE-thread Technologies Inc.</span>
            <span>·</span>
            <span>Bengaluru</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
