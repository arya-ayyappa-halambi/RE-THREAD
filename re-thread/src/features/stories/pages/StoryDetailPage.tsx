import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, INITIAL_ARTICLES } from '@/services';
import type { Article, Listing } from '@/shared/types';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { ROUTES } from '@/config/routes';
import { ArrowLeft, Clock, Calendar, User, Share2, Sparkles } from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';

export const StoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToast } = useUIStore();
  const [article, setArticle] = useState<Article | null>(null);
  const [curatedListings, setCuratedListings] = useState<Listing[]>([]);

  useEffect(() => {
    const list = db.get<Article[]>('articles') ?? INITIAL_ARTICLES;
    const found = list.find((a) => a.slug === slug);
    if (found) {
      setArticle(found);
    } else {
      setArticle(INITIAL_ARTICLES[0] ?? null);
    }
    const all = db.get<Listing[]>('listings') ?? [];
    setCuratedListings(all.filter((l) => l.status === 'live').slice(0, 4));
  }, [slug]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      addToast({ type: 'success', message: 'Article link copied to clipboard.' });
    }
  };

  if (!article) return null;

  return (
    <article data-testid="story-detail-page" className="max-w-[900px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex items-center justify-between">
        <Link
          to={ROUTES.STORIES}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink uppercase tracking-wider font-mono"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Stories
        </Link>
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink font-mono uppercase tracking-wider"
        >
          <Share2 className="w-3.5 h-3.5" /> Share
        </button>
      </div>

      {/* Hero Section */}
      <header className="space-y-4">
        <span className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-ink border border-line bg-mist/60 inline-block">
          {article.tag}
        </span>
        <h1 className="text-3xl sm:text-4xl font-light text-ink leading-tight tracking-wide">
          {article.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted pt-2 border-t border-line">
          <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {article.author}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {article.publishedAt}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {article.readTime}</span>
        </div>
      </header>

      {/* Featured Image */}
      <div className="aspect-[16/9] w-full bg-mist overflow-hidden border border-line">
        <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
      </div>

      {/* Article Body */}
      <div className="prose prose-neutral max-w-none space-y-6 text-sm text-ink leading-relaxed font-serif">
        <p className="text-base text-ink-soft leading-relaxed font-normal italic border-l-2 border-ink pl-4 py-1">
          {article.excerpt}
        </p>

        <p>{article.body}</p>

        <p>
          Second-hand shopping and occasion rentals across Bengaluru are evolving from thrift subcultures into mainstream lifestyle choices. Whether it is sourcing a handloom Chanderi saree for a one-day family wedding or investing in a vintage Nehru jacket with generational longevity, circular garments carry a distinct sense of craftsmanship that mass market fast fashion cannot replicate.
        </p>

        <div className="my-8 p-6 bg-mist/40 border border-line not-prose space-y-2 font-sans">
          <p className="text-xs uppercase font-mono tracking-widest text-muted flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Curator’s Take
          </p>
          <p className="text-xs text-ink leading-relaxed">
            "Before discarding or storing away occasion wear for years, consider listing it for rental. High-demand wedding wear easily recovers 100% of its initial cost within 3–4 bookings."
          </p>
        </div>

        <p>
          By inspecting garments via our automated AI audit and encouraging transparent seller return policies, RE-thread ensures that circular luxury remains trustworthy, verified, and accessible to everyone in Bengaluru.
        </p>
      </div>

      {/* Shop the Edit Carousel / Grid */}
      <section className="pt-10 border-t border-line space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Curated Archive</span>
            <h2 className="text-xl font-light uppercase tracking-wide text-ink mt-0.5">Shop the Edit</h2>
          </div>
          <Link to={ROUTES.BROWSE} className="text-xs uppercase font-mono tracking-wider underline text-ink">
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {curatedListings.map((listing) => (
            <ProductCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>
    </article>
  );
};

export default StoryDetailPage;
