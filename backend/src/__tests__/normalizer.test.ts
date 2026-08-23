import { describe, it, expect } from 'vitest';
import {
  cleanText,
  tokenizeText,
  normalizeColor,
  resolveItemAndCategory,
  normalizeLocation
} from '../services/normalizer';

describe('Normalizer Service', () => {
  it('cleans and lowercases text', () => {
    expect(cleanText('  Lost My AirPods Pro!!  ')).toBe('lost my airpods pro');
    expect(cleanText('')).toBe('');
    expect(cleanText(null)).toBe('');
  });

  it('tokenizes text and filters stop words while stemming plurals', () => {
    const tokens = tokenizeText('I lost my black backpack with a charger inside near the library');
    expect(tokens).toContain('black');
    expect(tokens).toContain('backpack');
    expect(tokens).toContain('charger');
    expect(tokens).toContain('library');
    expect(tokens).not.toContain('the');
    expect(tokens).not.toContain('my');
    expect(tokens).not.toContain('near');
  });

  it('normalizes colors into canonical color families', () => {
    expect(normalizeColor('navy').family).toBe('blue_dark');
    expect(normalizeColor('dark blue').family).toBe('blue_dark');
    expect(normalizeColor('silver').family).toBe('grey');
    expect(normalizeColor('grey').family).toBe('grey');
    expect(normalizeColor('burgundy').family).toBe('red_dark');
    expect(normalizeColor('black').family).toBe('black');
    expect(normalizeColor('dark').family).toBe('black');
    expect(normalizeColor(null).family).toBeNull();
  });

  it('resolves item aliases and categories', () => {
    const res1 = resolveItemAndCategory('AirPods Case', 'electronics');
    expect(res1.itemGroup).toBe('earbuds_case');
    expect(res1.canonicalCategory).toBe('electronics');

    const res2 = resolveItemAndCategory('wireless earbud case', 'accessories');
    expect(res2.itemGroup).toBe('earbuds_case');
    expect(res2.canonicalCategory).toBe('electronics');

    const res3 = resolveItemAndCategory('MacBook Pro', 'electronics');
    expect(res3.itemGroup).toBe('laptop');
  });

  it('normalizes locations and campus landmarks', () => {
    const loc1 = normalizeLocation('Library 2nd floor study area');
    expect(loc1.landmark).toBe('library');
    expect(loc1.zone).toBe('library_complex');

    const loc2 = normalizeLocation('Coffee shop beside cafeteria');
    expect(loc2.landmark).toBe('dining_area');
    expect(loc2.zone).toBe('dining_zone');

    const loc3 = normalizeLocation('Football field bleachers');
    expect(loc3.landmark).toBe('sports_area');
  });
});
