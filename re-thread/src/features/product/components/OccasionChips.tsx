import React from 'react';
import type { Occasion } from '@/shared/types';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/config/routes';

interface OccasionChipsProps {
  occasions: Occasion[];
}

export const OccasionChips: React.FC<OccasionChipsProps> = ({ occasions }) => {
  const navigate = useNavigate();

  if (occasions.length === 0) return null;

  const formatLabel = (occ: string) =>
    occ.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  return (
    <div data-testid="product-occasion-chips" className="flex flex-wrap gap-2">
      {occasions.map((occ) => (
        <button
          key={occ}
          type="button"
          data-testid={`occasion-chip-${occ}`}
          onClick={() => navigate(`${ROUTES.BROWSE}?occasion=${encodeURIComponent(occ)}`)}
          className="px-3 py-1 text-xs border border-line text-muted hover:border-ink hover:text-ink transition-colors uppercase tracking-wider"
        >
          {formatLabel(occ)}
        </button>
      ))}
    </div>
  );
};

