import { describe, it, expect, beforeEach } from 'vitest';
import { reportRepository } from '../repositories/report.repository';
import { matchingService } from '../services/matching.service';
import { createReportSchema } from '../validation/report.validator';
import { initDatabase } from '../config/database';
import { Report } from '../types';

beforeEach(() => {
  initDatabase();
  reportRepository.clearAll();
});

describe('12 Benchmark Assessment Scenarios', () => {
  // Scenario 1: Same category, color, location, and date
  it('Scenario 1: Same category, color, location, and date yields a strong match (>= 75)', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Black AirPods Pro',
      category: 'electronics',
      description: 'Lost my black AirPods Pro in cafeteria during lunch',
      color: 'black',
      brand: 'Apple',
      location: 'Cafeteria',
      event_date: '2026-08-22',
      time_period: 'afternoon',
      status: 'open'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Black AirPods Case',
      category: 'electronics',
      description: 'Found black AirPods case near cafeteria',
      color: 'black',
      brand: 'Apple',
      location: 'Cafeteria',
      event_date: '2026-08-22',
      time_period: 'evening',
      status: 'open'
    });

    const matches = matchingService.findMatchesForReport(lost);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].score).toBeGreaterThanOrEqual(75);
    expect(matches[0].confidence).toBe('strong');
  });

  // Scenario 2: Similar item names using synonyms
  it('Scenario 2: Matches similar item names using synonyms (AirPods ↔ Wireless Earbuds)', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'AirPods',
      category: 'electronics',
      description: 'Lost wireless earbuds in campus cafe',
      color: 'dark',
      location: 'Coffee shop',
      event_date: '2026-08-22',
      time_period: 'afternoon'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Wireless Earbuds',
      category: 'electronics',
      description: 'Found bluetooth earbud set in cafe',
      color: 'black',
      location: 'Coffee shop beside cafeteria',
      event_date: '2026-08-22',
      time_period: 'afternoon'
    });

    const matches = matchingService.findMatchesForReport(lost);
    expect(matches.length).toBe(1);
    expect(matches[0].score).toBeGreaterThanOrEqual(70);
    expect(matches[0].explanation.matchingFactors.some(f => f.includes('item'))).toBe(true);
  });

  // Scenario 3: Same item but distant location
  it('Scenario 3: Same item but distant location receives reduced score without crashing', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Black Backpack',
      category: 'backpacks_bags',
      description: 'Lost backpack in the library stacks',
      color: 'black',
      location: 'Library',
      event_date: '2026-08-22'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Black Backpack',
      category: 'backpacks_bags',
      description: 'Found black backpack on football field bleachers',
      color: 'black',
      location: 'Football field stadium',
      event_date: '2026-08-22'
    });

    const matches = matchingService.findMatchesForReport(lost);
    expect(matches.length).toBe(1);
    // Should still match on item & color & date, but receive 0 location points
    expect(matches[0].score).toBeLessThan(75);
    expect(matches[0].explanation.factorBreakdown.find(f => f.category === 'location')?.earned).toBe(0);
  });

  // Scenario 4: Same item and location but large date gap
  it('Scenario 4: Same item and location with 2-week date gap receives reduced date points', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'MacBook Charger',
      category: 'electronics',
      description: 'White Apple USB-C laptop charger',
      color: 'white',
      location: 'Library study room',
      event_date: '2026-08-01'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Laptop Charger',
      category: 'electronics',
      description: 'White 67W power adapter',
      color: 'white',
      location: 'Library study room',
      event_date: '2026-08-16' // 15 days later
    });

    const matches = matchingService.findMatchesForReport(lost);
    expect(matches.length).toBe(1);
    const dateFactor = matches[0].explanation.factorBreakdown.find(f => f.category === 'date_time');
    expect(dateFactor?.earned).toBeLessThanOrEqual(4);
  });

  // Scenario 5: Different items sharing the same color
  it('Scenario 5: Different items sharing the same color are hard-filtered', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Black Phone Case',
      category: 'accessories',
      description: 'Black iPhone protective case',
      color: 'black',
      location: 'Science Hall',
      event_date: '2026-08-22'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Black Backpack',
      category: 'backpacks_bags',
      description: 'Black Herschel bag',
      color: 'black',
      location: 'Science Hall',
      event_date: '2026-08-22'
    });

    const matches = matchingService.findMatchesForReport(lost);
    // Category mismatch between phone accessory and backpack must filter out
    expect(matches.length).toBe(0);
  });

  // Scenario 6: Missing color and location (Incomplete report)
  it('Scenario 6: Incomplete report with missing color and location does not crash and treats missing fields as neutral', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Bag',
      category: 'backpacks_bags',
      description: 'Lost a bag somewhere on campus',
      color: null,
      location: null,
      event_date: '2026-08-22'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Blue Backpack',
      category: 'backpacks_bags',
      description: 'Found blue backpack near library',
      color: 'blue',
      location: 'Library',
      event_date: '2026-08-22'
    });

    const matches = matchingService.findMatchesForReport(lost, 20);
    expect(matches.length).toBe(1);
    expect(matches[0].explanation.missingFactors.length).toBeGreaterThanOrEqual(1);
    expect(matches[0].explanation.conflictingFactors).toEqual([]);
  });

  // Scenario 7: Conflicting brand or distinctive details
  it('Scenario 7: Conflicting brand applies penalty reduction', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Red Backpack',
      category: 'backpacks_bags',
      description: 'Red Nike bag with broken zipper',
      color: 'red',
      brand: 'Nike',
      location: 'Student Center',
      event_date: '2026-08-22'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Red Backpack',
      category: 'backpacks_bags',
      description: 'Red Adidas bag',
      color: 'red',
      brand: 'Adidas',
      location: 'Student Center',
      event_date: '2026-08-22'
    });

    const matches = matchingService.findMatchesForReport(lost, 10);
    expect(matches.length).toBe(1);
    expect(matches[0].explanation.conflictingFactors.some(c => c.includes('Conflicting brand'))).toBe(true);
  });

  // Scenario 8: Found date before lost date
  it('Scenario 8: Found date before lost date flags chronological conflict', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Keys',
      category: 'keys',
      description: 'Dorm room key',
      location: 'Dorm hall',
      event_date: '2026-08-25'
    });

    const found = reportRepository.create({
      type: 'found',
      item_name: 'Keys',
      category: 'keys',
      description: 'Dorm room key',
      location: 'Dorm hall',
      event_date: '2026-08-20' // Found 5 days BEFORE lost!
    });

    const matches = matchingService.findMatchesForReport(lost, 10);
    expect(matches[0].explanation.conflictingFactors.some(c => c.includes('Chronological conflict'))).toBe(true);
  });

  // Scenario 9: Multiple possible matches ranked properly
  it('Scenario 9: Multiple candidates are correctly ranked in descending score order', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Black Backpack',
      category: 'backpacks_bags',
      description: 'Black backpack containing laptop and charger',
      color: 'black',
      brand: 'Herschel',
      location: 'Library',
      event_date: '2026-08-22'
    });

    // Found A: Strong match
    reportRepository.create({
      type: 'found',
      item_name: 'Black Backpack',
      category: 'backpacks_bags',
      description: 'Black Herschel backpack with laptop charger',
      color: 'black',
      brand: 'Herschel',
      location: 'Library',
      event_date: '2026-08-22'
    });

    // Found B: Distant location match
    reportRepository.create({
      type: 'found',
      item_name: 'Black Backpack',
      category: 'backpacks_bags',
      description: 'Black backpack',
      color: 'black',
      brand: null,
      location: 'Football field',
      event_date: '2026-08-22'
    });

    // Found C: Weak match with large date gap and different color
    reportRepository.create({
      type: 'found',
      item_name: 'Backpack',
      category: 'backpacks_bags',
      description: 'Backpack found',
      color: 'grey',
      brand: null,
      location: 'Student Center',
      event_date: '2026-08-01'
    });

    const matches = matchingService.findMatchesForReport(lost);
    expect(matches.length).toBeGreaterThanOrEqual(2);
    // Highest score should be candidate A
    expect(matches[0].score).toBeGreaterThan(matches[1].score);
  });

  // Scenario 10: No suitable matches
  it('Scenario 10: Returns empty match array when candidates are below threshold (< 30)', () => {
    const lost = reportRepository.create({
      type: 'lost',
      item_name: 'Car Keys',
      category: 'keys',
      description: 'Silver Toyota key fob',
      color: 'silver',
      location: 'Parking lot B',
      event_date: '2026-08-22'
    });

    reportRepository.create({
      type: 'found',
      item_name: 'Hydro Flask',
      category: 'bottles_mugs',
      description: 'Green water bottle',
      color: 'green',
      location: 'Gym',
      event_date: '2026-08-22'
    });

    const matches = matchingService.findMatchesForReport(lost);
    expect(matches).toEqual([]);
  });

  // Scenario 11: Duplicate or near-identical reports
  it('Scenario 11: Handles duplicate submissions cleanly', () => {
    const report1 = reportRepository.create({
      type: 'lost',
      item_name: 'AirPods',
      category: 'electronics',
      description: 'Lost in library',
      event_date: '2026-08-22'
    });

    const report2 = reportRepository.create({
      type: 'lost',
      item_name: 'AirPods',
      category: 'electronics',
      description: 'Lost in library (duplicate)',
      event_date: '2026-08-22'
    });

    expect(report1.id).not.toBe(report2.id);
    // Candidate filtering ensures lost cannot match with another lost
    const matches = matchingService.findMatchesForReport(report1);
    expect(matches.some(m => m.candidateReport.id === report2.id)).toBe(false);
  });

  // Scenario 12: Invalid form submissions
  it('Scenario 12: Validator rejects invalid payloads with clear error messages', () => {
    // Missing both item name and category
    const res1 = createReportSchema.safeParse({
      type: 'lost',
      description: 'Lost somewhere',
      event_date: '2026-08-22'
    });
    expect(res1.success).toBe(false);

    // Invalid report type
    const res2 = createReportSchema.safeParse({
      type: 'stolen',
      item_name: 'Phone',
      description: 'My phone',
      event_date: '2026-08-22'
    });
    expect(res2.success).toBe(false);

    // Date in future (e.g. year 2099)
    const res3 = createReportSchema.safeParse({
      type: 'lost',
      item_name: 'Phone',
      description: 'My iPhone was lost',
      event_date: '2099-01-01'
    });
    expect(res3.success).toBe(false);
  });
});
