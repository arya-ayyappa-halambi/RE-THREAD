import { describe, it, expect } from 'vitest';
import { analyzeGarmentImage } from '@/services/ai/garmentVisionExtractor';

describe('Garment Vision & Attribute Extraction', () => {
  it('returns valid fallback analysis when given empty or invalid source', async () => {
    const analysis = await analyzeGarmentImage('');
    expect(analysis).toBeDefined();
    expect(analysis.detectedType).toBe('shirt');
    expect(analysis.detectedCategory).toBe('unisex');
    expect(analysis.stainAnalysis.hasStain).toBe(false);
  });
});
