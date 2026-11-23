import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { ShoppingBag, ArrowLeft, Search, Calendar, Tag } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div data-testid="not-found-page" className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-[550px] w-full text-center space-y-8 border border-line bg-paper p-8 sm:p-12 shadow-sm">
        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-widest text-muted block">Error 404</span>
          <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-wide text-ink">
            Off the Rack
          </h1>
          <p className="text-xs sm:text-sm text-muted leading-relaxed font-serif max-w-[420px] mx-auto">
            The page, collection, or pre-loved garment you are looking for has either found a new owner, moved, or expired.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate(ROUTES.USER_HOME)}
            data-testid="not-found-home-btn"
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Home
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate(ROUTES.BROWSE)}
            data-testid="not-found-browse-btn"
            className="w-full sm:w-auto"
          >
            <Search className="w-4 h-4 mr-1.5" /> Browse Garments
          </Button>
        </div>

        <div className="pt-6 border-t border-line text-xs font-mono space-y-2">
          <span className="text-[10px] text-muted uppercase tracking-wider block">Popular Destinations:</span>
          <div className="flex flex-wrap items-center justify-center gap-4 text-ink">
            <button
              type="button"
              onClick={() => navigate(ROUTES.RENT)}
              className="flex items-center gap-1 hover:underline underline-offset-4"
            >
              <Calendar className="w-3.5 h-3.5 text-muted" /> Occasion Rentals
            </button>
            <span className="text-line">|</span>
            <button
              type="button"
              onClick={() => navigate(ROUTES.SELL)}
              className="flex items-center gap-1 hover:underline underline-offset-4"
            >
              <Tag className="w-3.5 h-3.5 text-muted" /> Start Selling
            </button>
            <span className="text-line">|</span>
            <button
              type="button"
              onClick={() => navigate(ROUTES.STORIES)}
              className="flex items-center gap-1 hover:underline underline-offset-4"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-muted" /> Editorial Stories
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
