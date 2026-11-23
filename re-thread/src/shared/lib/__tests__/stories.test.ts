import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { db, initDb, INITIAL_ARTICLES } from '@/services';
import type { Article } from '@/shared/types';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Phase 11: Stories, Editorial and Polish Acceptance Criteria', () => {
  beforeAll(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: new MockStorage(), writable: true });
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('INITIAL_ARTICLES contains curated styling guides and sustainable circularity essays', () => {
    expect(INITIAL_ARTICLES.length).toBeGreaterThanOrEqual(4);

    INITIAL_ARTICLES.forEach((article) => {
      expect(article.slug).toBeDefined();
      expect(article.title.length).toBeGreaterThan(10);
      expect(article.tag).toBeDefined();
      expect(article.readTime).toMatch(/min read/);
      expect(article.author).toBeDefined();
      expect(article.body.length).toBeGreaterThan(20);
    });
  });

  it('initDb populates articles in mock database with persistence', () => {
    expect(db.get<Article[]>('articles')).toBeNull();

    initDb();

    const seeded = db.get<Article[]>('articles');
    expect(seeded).not.toBeNull();
    expect(seeded?.length).toBe(INITIAL_ARTICLES.length);
    expect(seeded?.some((a) => a.slug === 'bengaluru-thrift-guide-2026')).toBe(true);
  });

  it('filters articles by tag accurately', () => {
    const impactArticles = INITIAL_ARTICLES.filter((a) => a.tag.toLowerCase() === 'impact');
    expect(impactArticles.length).toBeGreaterThanOrEqual(1);
    expect(impactArticles[0]?.slug).toBe('rental-vs-buying-wedding-season');

    const sellerGuides = INITIAL_ARTICLES.filter((a) => a.tag.toLowerCase() === 'seller guide');
    expect(sellerGuides.length).toBeGreaterThanOrEqual(1);
    expect(sellerGuides[0]?.slug).toBe('how-to-photograph-clothes-for-ai-verification');
  });

  it('retrieves individual story detail by slug', () => {
    const slug = 'how-to-photograph-clothes-for-ai-verification';
    const found = INITIAL_ARTICLES.find((a) => a.slug === slug);

    expect(found).toBeDefined();
    expect(found?.title).toContain('AI Quality Check');
    expect(found?.author).toBe('RE-thread Curators');
  });
});
