import { describe, it, expect } from 'vitest';
import { calculateMatchScore } from '../services/scoringEngine';
import { Report } from '../types';

describe('Scoring Engine', () => {
  it('calculates a strong score (>75) for identical item, color, location, and date', () => {
    const lost: Report = {
      id: 'lost-1',
      type: 'lost',
      item_name: 'AirPods Pro Case',
      category: 'electronics',
      description: 'Lost my black AirPods Pro case in the cafeteria yesterday afternoon',
      color: 'black',
      brand: 'Apple',
      location: 'Cafeteria',
      event_date: '2026-08-22',
      time_period: 'afternoon',
      distinctive_details: 'Small sticker mark',
      contact_info: 'alex@campus.edu',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const found: Report = {
      id: 'found-1',
      type: 'found',
      item_name: 'Wireless Earbud Case',
      category: 'electronics',
      description: 'Found dark wireless earbud case beside cafeteria coffee shop',
      color: 'dark',
      brand: 'Apple',
      location: 'Coffee shop beside cafeteria',
      event_date: '2026-08-22',
      time_period: 'evening',
      distinctive_details: 'Sticker residue',
      contact_info: 'desk@campus.edu',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = calculateMatchScore(lost, found);
    expect(result.totalScore).toBeGreaterThanOrEqual(75);
    expect(result.confidence).toBe('strong');
    expect(result.explanation.matchingFactors.length).toBeGreaterThan(2);
  });

  it('penalizes conflicting brands (-8) and conflicting colors (-5)', () => {
    const lost: Report = {
      id: 'lost-2',
      type: 'lost',
      item_name: 'Backpack',
      category: 'backpacks_bags',
      description: 'Red Nike backpack with broken zipper',
      color: 'red',
      brand: 'Nike',
      location: 'Library',
      event_date: '2026-08-22',
      time_period: 'afternoon',
      distinctive_details: 'Broken zipper',
      contact_info: 'emily@campus.edu',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const foundConflicting: Report = {
      id: 'found-2',
      type: 'found',
      item_name: 'Backpack',
      category: 'backpacks_bags',
      description: 'Blue Adidas backpack in perfect condition',
      color: 'blue',
      brand: 'Adidas',
      location: 'Library',
      event_date: '2026-08-22',
      time_period: 'afternoon',
      distinctive_details: 'Perfect condition',
      contact_info: 'security@campus.edu',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = calculateMatchScore(lost, foundConflicting);
    expect(result.explanation.conflictingFactors.length).toBeGreaterThan(0);
    // Score should be reduced significantly due to brand and color penalties
    expect(result.totalScore).toBeLessThan(60);
  });

  it('treats missing values as neutral without applying conflict penalties', () => {
    const lost: Report = {
      id: 'lost-3',
      type: 'lost',
      item_name: 'Water Bottle',
      category: 'bottles_mugs',
      description: 'Stainless steel bottle left somewhere in gym',
      color: null,
      brand: null,
      location: 'Gym',
      event_date: '2026-08-22',
      time_period: 'morning',
      distinctive_details: null,
      contact_info: null,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const found: Report = {
      id: 'found-3',
      type: 'found',
      item_name: 'Bottle',
      category: 'bottles_mugs',
      description: 'Found bottle in gym lockers',
      color: 'green',
      brand: 'Hydro Flask',
      location: 'Gym',
      event_date: '2026-08-22',
      time_period: 'afternoon',
      distinctive_details: null,
      contact_info: null,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = calculateMatchScore(lost, found);
    expect(result.explanation.conflictingFactors).toEqual([]);
    expect(result.explanation.missingFactors.length).toBeGreaterThan(0);
  });

  it('heavily penalizes impossible dates (found before lost)', () => {
    const lost: Report = {
      id: 'lost-4',
      type: 'lost',
      item_name: 'Backpack',
      category: 'backpacks_bags',
      description: 'Black backpack',
      color: 'black',
      brand: null,
      location: 'Library',
      event_date: '2026-08-25', // Lost on 25th
      time_period: 'morning',
      distinctive_details: null,
      contact_info: null,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const found: Report = {
      id: 'found-4',
      type: 'found',
      item_name: 'Backpack',
      category: 'backpacks_bags',
      description: 'Black backpack',
      color: 'black',
      brand: null,
      location: 'Library',
      event_date: '2026-08-20', // Found 5 days earlier!
      time_period: 'evening',
      distinctive_details: null,
      contact_info: null,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = calculateMatchScore(lost, found);
    expect(result.explanation.conflictingFactors.some(c => c.includes('Chronological conflict'))).toBe(true);
  });
});
