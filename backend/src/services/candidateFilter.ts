import { Report } from '../types';
import { resolveItemAndCategory } from './normalizer';

export interface FilterResult {
  eligible: boolean;
  reason?: string;
}

/**
 * Validates whether two reports should proceed to soft scoring or be hard-filtered.
 */
export function evaluateCandidateEligibility(target: Report, candidate: Report): FilterResult {
  // 1. Same ID check
  if (target.id === candidate.id) {
    return { eligible: false, reason: 'Cannot match report with itself' };
  }

  // 2. Opposite Type Rule: Lost ↔ Found only
  if (target.type === candidate.type) {
    return {
      eligible: false,
      reason: `Incompatible report types: cannot match ${target.type} with ${candidate.type}`
    };
  }

  // 3. Status filter: Exclude closed or resolved reports
  if (candidate.status === 'closed' || candidate.status === 'resolved') {
    return {
      eligible: false,
      reason: `Candidate report is already ${candidate.status}`
    };
  }

  // 4. Hard Category Compatibility Check
  const targetMeta = resolveItemAndCategory(target.item_name, target.category);
  const candidateMeta = resolveItemAndCategory(candidate.item_name, candidate.category);

  // If both have distinct canonical categories and neither is generic "other" or "accessories"
  const flexibleCategories = new Set(['other', 'accessories', 'backpacks_bags']);
  
  if (
    targetMeta.canonicalCategory !== candidateMeta.canonicalCategory &&
    !flexibleCategories.has(targetMeta.canonicalCategory) &&
    !flexibleCategories.has(candidateMeta.canonicalCategory)
  ) {
    return {
      eligible: false,
      reason: `Fundamentally incompatible categories: ${targetMeta.canonicalCategory} vs ${candidateMeta.canonicalCategory}`
    };
  }

  // Specific item group incompatibility check:
  // e.g. Phone vs Backpack, Keys vs Laptop, Wallet vs Headphones
  if (targetMeta.itemGroup && candidateMeta.itemGroup) {
    const incompatibleGroups: Record<string, string[]> = {
      phone: ['backpack', 'keys', 'bottle', 'jacket', 'wallet'],
      backpack: ['phone', 'keys', 'bottle', 'glasses', 'watch'],
      keys: ['backpack', 'phone', 'laptop', 'earbuds', 'jacket', 'bottle'],
      laptop: ['keys', 'bottle', 'jacket', 'glasses', 'wallet'],
      earbuds: ['keys', 'bottle', 'jacket', 'wallet', 'backpack']
    };

    if (incompatibleGroups[targetMeta.itemGroup]?.includes(candidateMeta.itemGroup)) {
      return {
        eligible: false,
        reason: `Clearly different items: ${target.item_name} (${targetMeta.itemGroup}) vs ${candidate.item_name} (${candidateMeta.itemGroup})`
      };
    }
  }

  return { eligible: true };
}
