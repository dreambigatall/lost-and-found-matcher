import { describe, it, expect } from 'vitest';
import { evaluateCandidateEligibility } from '../services/candidateFilter';
import { Report } from '../types';

const baseLostReport: Report = {
  id: 'lost-1',
  type: 'lost',
  item_name: 'iPhone 14',
  category: 'electronics',
  description: 'Black phone lost in cafeteria',
  color: 'black',
  brand: 'Apple',
  location: 'Cafeteria',
  event_date: '2026-08-23',
  time_period: 'afternoon',
  distinctive_details: null,
  contact_info: 'alex@campus.edu',
  status: 'open',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

describe('Candidate Hard Filter', () => {
  it('rejects comparing report with itself', () => {
    const res = evaluateCandidateEligibility(baseLostReport, baseLostReport);
    expect(res.eligible).toBe(false);
  });

  it('rejects comparing same types (Lost vs Lost)', () => {
    const anotherLost: Report = { ...baseLostReport, id: 'lost-2' };
    const res = evaluateCandidateEligibility(baseLostReport, anotherLost);
    expect(res.eligible).toBe(false);
    expect(res.reason).toContain('Incompatible report types');
  });

  it('rejects closed or resolved candidate reports', () => {
    const closedFound: Report = {
      ...baseLostReport,
      id: 'found-1',
      type: 'found',
      status: 'closed'
    };
    const res = evaluateCandidateEligibility(baseLostReport, closedFound);
    expect(res.eligible).toBe(false);
    expect(res.reason).toContain('already closed');
  });

  it('rejects fundamentally incompatible categories (phone vs backpack)', () => {
    const backpackFound: Report = {
      id: 'found-2',
      type: 'found',
      item_name: 'Backpack',
      category: 'backpacks_bags',
      description: 'Found black backpack',
      color: 'black',
      brand: null,
      location: 'Cafeteria',
      event_date: '2026-08-23',
      time_period: 'afternoon',
      distinctive_details: null,
      contact_info: null,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const res = evaluateCandidateEligibility(baseLostReport, backpackFound);
    expect(res.eligible).toBe(false);
  });

  it('allows compatible opposite reports (Lost iPhone vs Found Smartphone)', () => {
    const smartphoneFound: Report = {
      id: 'found-3',
      type: 'found',
      item_name: 'Smartphone',
      category: 'electronics',
      description: 'Found dark phone in dining area',
      color: 'black',
      brand: 'Apple',
      location: 'Cafeteria',
      event_date: '2026-08-23',
      time_period: 'evening',
      distinctive_details: null,
      contact_info: null,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const res = evaluateCandidateEligibility(baseLostReport, smartphoneFound);
    expect(res.eligible).toBe(true);
  });
});
