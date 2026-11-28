import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { db, INITIAL_ARTICLES } from '@/services';
import type { Article } from '@/shared/types';
import { Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { BookOpen, Sparkles, Droplets, Leaf, ArrowRight, Clock, User } from 'lucide-react';

const TAGS = ['All', 'Community', 'Impact', 'Seller Guide', 'Care'] as const;

export const StoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<Article[]>([]);
  
  const tagParam = searchParams.get('tag');
  const initialTag = tagParam && TAGS.some((t) => t.toLowerCase() === tagParam.toLowerCase())
    ? TAGS.find((t) => t.toLowerCase() === tagParam.toLowerCase())!
    : 'All';

  const [selectedTag, setSelectedTag] = useState<string>(initialTag);

  useEffect(() => {
    if (tagParam && TAGS.some((t) => t.toLowerCase() === tagParam.toLowerCase())) {
      setSelectedTag(TAGS.find((t) => t.toLowerCase() === tagParam.toLowerCase())!);
    }
  }, [tagParam]);

  useEffect(() => {
    const list = db.get<Article[]>('articles');
    if (list && list.length >= INITIAL_ARTICLES.length) {
      setArticles(list);
    } else {
      setArticles(INITIAL_ARTICLES);
      db.set('articles', INITIAL_ARTICLES);
    }
  }, []);

  const handleSelectTag = (tag: string) => {
    setSelectedTag(tag);
    if (tag === 'All') {
      searchParams.delete('tag');
    } else {
      searchParams.set('tag', tag);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filtered = selectedTag === 'All'
    ? articles
    : articles.filter((a) => a.tag.toLowerCase() === selectedTag.toLowerCase());

  return (
    <div data-testid="stories-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Title Header */}
      <div className="text-center max-w-[700px] mx-auto space-y-3">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted flex items-center justify-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" /> RE-thread Editorial
        </span>
        <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-wide text-ink">The Circular Edit</h1>
        <p className="text-xs sm:text-sm text-muted leading-relaxed font-serif">
          Curated perspectives on sustainable luxury, wardrobe longevity, second-hand styling guides, and Bengaluru’s pre-loved renaissance.
        </p>
      </div>

      {/* Tag Filters */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 text-xs">
        {TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            data-testid={`tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => handleSelectTag(tag)}
            className={`px-3.5 py-1.5 uppercase font-mono text-[11px] tracking-wider transition-colors border ${
              selectedTag === tag ? 'bg-ink text-paper border-ink font-medium' : 'border-line text-muted hover:text-ink bg-paper'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((article) => (
          <article
            key={article.slug}
            data-testid={`article-card-${article.slug}`}
            onClick={() => navigate(ROUTES.STORY_DETAIL.replace(':slug', article.slug))}
            className="border border-line bg-paper group cursor-pointer hover:border-ink transition-all flex flex-col justify-between overflow-hidden"
          >
            <div className="space-y-4">
              <div className="aspect-[16/9] w-full bg-mist overflow-hidden relative">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-paper/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-ink border border-line">
                  {article.tag}
                </span>
              </div>
              <div className="p-6 pt-2 space-y-2">
                <div className="flex items-center gap-3 text-[11px] font-mono text-muted">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><User className="w-3 h-3" /> {article.author}</span>
                </div>
                <h2 className="text-xl font-light text-ink group-hover:underline underline-offset-4 leading-snug">
                  {article.title}
                </h2>
                <p className="text-xs text-muted leading-relaxed line-clamp-2">
                  {article.excerpt}
                </p>
              </div>
            </div>
            <div className="p-6 pt-0 flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-ink font-medium">
              <span>Read Story</span> <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </article>
        ))}
      </div>

      {/* Our Impact Row */}
      <div className="border border-line bg-mist/50 p-8 space-y-6">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Measurable Circularity</span>
          <h2 className="text-xl font-light uppercase tracking-wide text-ink">Bengaluru Collective Impact</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="space-y-1 border-r-0 sm:border-r border-line p-2">
            <Droplets className="w-5 h-5 mx-auto text-blue-600 mb-1" />
            <p className="text-2xl font-mono font-medium text-ink">10,400+ L</p>
            <p className="text-xs text-muted">Water saved via rental & preloved rotation</p>
          </div>
          <div className="space-y-1 border-r-0 sm:border-r border-line p-2">
            <Leaf className="w-5 h-5 mx-auto text-ok mb-1" />
            <p className="text-2xl font-mono font-medium text-ink">2,850+ kg</p>
            <p className="text-xs text-muted">CO₂ emissions mitigated across Bengaluru</p>
          </div>
          <div className="space-y-1 p-2">
            <Sparkles className="w-5 h-5 mx-auto text-amber-500 mb-1" />
            <p className="text-2xl font-mono font-medium text-ink">4,200+</p>
            <p className="text-xs text-muted">Garments recirculated instead of discarded</p>
          </div>
        </div>
      </div>

      {/* Community Callout */}
      <div className="border border-line bg-paper p-8 text-center max-w-[600px] mx-auto space-y-4">
        <h3 className="text-lg font-light uppercase tracking-wide text-ink">Contribute to the Archive</h3>
        <p className="text-xs text-muted leading-relaxed">
          Are you an ethical designer, wardrobe stylist, or vintage collector based in Bengaluru? Share your garment preservation guides with our community.
        </p>
        <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.SELL)}>
          List with RE-thread
        </Button>
      </div>
    </div>
  );
};

export default StoriesPage;
