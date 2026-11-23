import React from 'react';
import type { Review } from '@/shared/types';
import { Rating } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';

interface ReviewSummaryProps {
  reviews: Review[];
}

/** RatingSummary bar chart + aggregate stats */
const ReviewSummary: React.FC<ReviewSummaryProps> = ({ reviews }) => {
  if (reviews.length === 0) return null;
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  const fitAvg = reviews.filter((r) => r.fit).reduce((s, r) => s + (r.fit ?? 3), 0) / (reviews.filter((r) => r.fit).length || 1);

  return (
    <div className="flex flex-col sm:flex-row gap-6 pb-6 border-b border-line">
      <div className="text-center sm:border-r sm:border-line sm:pr-8">
        <div className="text-5xl font-light text-ink">{avg.toFixed(1)}</div>
        <Rating value={avg} size="md" className="justify-center mt-1" />
        <p className="text-xs text-muted mt-1">{reviews.length} reviews</p>
      </div>
      <div className="flex-1 space-y-1.5">
        {counts.map(({ star, count }) => (
          <div key={star} className="flex items-center gap-2 text-xs">
            <span className="w-4 text-right text-muted">{star}</span>
            <div className="flex-1 h-1.5 bg-mist overflow-hidden">
              <div
                className="h-full bg-ink transition-all"
                style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }}
              />
            </div>
            <span className="w-5 text-muted">{count}</span>
          </div>
        ))}
        <div className="pt-2 text-xs text-muted">
          Fit: <span className="text-ink font-medium">{fitAvg.toFixed(1)} / 5</span> (runs small ↔ true ↔ large)
        </div>
      </div>
    </div>
  );
};

interface ReviewCardProps {
  review: Review;
}

const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => (
  <div data-testid={`review-card-${review.id}`} className="py-4 border-b border-line last:border-0">
    <div className="flex items-start justify-between gap-2 mb-2">
      <div>
        <Rating value={review.rating} size="sm" />
        <h4 className="text-xs font-medium text-ink mt-1">{review.title}</h4>
      </div>
      <span className="text-[11px] text-muted whitespace-nowrap">{formatDate(review.createdAt)}</span>
    </div>
    <p className="text-xs text-muted leading-relaxed">{review.body}</p>
    {(review.height || review.sizePurchased || review.bodyType) && (
      <div className="flex flex-wrap gap-3 mt-2 text-[11px] text-muted font-mono">
        {review.sizePurchased && <span>Bought: {review.sizePurchased}</span>}
        {review.height && <span>Height: {review.height}</span>}
        {review.weight && <span>Weight: {review.weight}</span>}
        {review.bodyType && <span>Build: {review.bodyType}</span>}
      </div>
    )}
  </div>
);

interface ReviewSectionProps {
  reviews: Review[];
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ reviews }) => {
  const [sort, setSort] = React.useState<'newest' | 'highest' | 'lowest'>('newest');

  const sorted = [...reviews].sort((a, b) => {
    if (sort === 'highest') return b.rating - a.rating;
    if (sort === 'lowest') return a.rating - b.rating;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <section data-testid="review-section" className="mt-10">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest font-medium text-ink">
          Customer Reviews {reviews.length > 0 && `(${reviews.length})`}
        </h2>
        {reviews.length > 1 && (
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            data-testid="review-sort-select"
            className="text-xs border border-line bg-paper text-ink px-2 py-1 focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
          </select>
        )}
      </div>
      {reviews.length === 0 ? (
        <p className="text-xs text-muted py-6 border-t border-line">No reviews yet for this listing.</p>
      ) : (
        <>
          <ReviewSummary reviews={reviews} />
          <div className="mt-4">
            {sorted.map((r) => <ReviewCard key={r.id} review={r} />)}
          </div>
        </>
      )}
    </section>
  );
};

