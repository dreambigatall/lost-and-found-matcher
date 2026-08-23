import { Report, FactorScore, MatchExplanation, ConfidenceLevel } from '../types';
import {
  cleanText,
  tokenizeText,
  normalizeColor,
  resolveItemAndCategory,
  normalizeLocation
} from './normalizer';
import { generateMatchSummary } from './explanationGenerator';

export interface ScoreCalculationResult {
  totalScore: number;
  confidence: ConfidenceLevel;
  factors: FactorScore[];
  explanation: MatchExplanation;
}

/**
 * Calculates a 100-point explainable weighted matching score between a target and candidate report.
 */
export function calculateMatchScore(target: Report, candidate: Report): ScoreCalculationResult {
  // Ensure lost report is reference for date chronology if possible
  const lostReport = target.type === 'lost' ? target : candidate;
  const foundReport = target.type === 'found' ? target : candidate;

  const factors: FactorScore[] = [];
  let penalties = 0;

  // ==========================================
  // 1. Item & Category Similarity (Weight: 30)
  // ==========================================
  const targetItemMeta = resolveItemAndCategory(target.item_name, target.category);
  const candidateItemMeta = resolveItemAndCategory(candidate.item_name, candidate.category);

  let itemEarned = 0;
  let itemStatus: FactorScore['status'] = 'neutral';
  let itemExplanation = '';

  if (targetItemMeta.itemGroup && candidateItemMeta.itemGroup && targetItemMeta.itemGroup === candidateItemMeta.itemGroup) {
    itemEarned = 30;
    itemStatus = 'match';
    itemExplanation = `Exact item match: Both identify as "${targetItemMeta.itemGroup.replace(/_/g, ' ')}"`;
  } else if (
    (targetItemMeta.itemGroup && candidateItemMeta.itemGroup) &&
    (
      (targetItemMeta.itemGroup.includes(candidateItemMeta.itemGroup) || candidateItemMeta.itemGroup.includes(targetItemMeta.itemGroup)) ||
      (targetItemMeta.itemGroup.startsWith('earbuds') && candidateItemMeta.itemGroup.startsWith('earbuds')) ||
      (targetItemMeta.itemGroup.startsWith('laptop') && candidateItemMeta.itemGroup.startsWith('laptop'))
    )
  ) {
    itemEarned = 26;
    itemStatus = 'match';
    itemExplanation = `Closely related item types: "${target.item_name}" and "${candidate.item_name}"`;
  } else if (targetItemMeta.canonicalCategory === candidateItemMeta.canonicalCategory) {
    // Check token overlap in item names
    const targetTokens = tokenizeText(target.item_name);
    const candidateTokens = tokenizeText(candidate.item_name);
    const sharedItemTokens = targetTokens.filter(t => candidateTokens.includes(t));

    if (sharedItemTokens.length > 0) {
      itemEarned = 22;
      itemStatus = 'partial';
      itemExplanation = `Same category (${targetItemMeta.canonicalCategory}) with matching terms (${sharedItemTokens.join(', ')})`;
    } else {
      itemEarned = 15;
      itemStatus = 'partial';
      itemExplanation = `Shared category "${targetItemMeta.canonicalCategory.replace(/_/g, ' ')}", but item names differ`;
    }
  } else if (targetItemMeta.canonicalCategory === 'other' || candidateItemMeta.canonicalCategory === 'other') {
    itemEarned = 8;
    itemStatus = 'neutral';
    itemExplanation = 'One or both reports use a general or unclassified category';
  } else {
    itemEarned = 0;
    itemStatus = 'conflict';
    itemExplanation = `Different categories: ${targetItemMeta.canonicalCategory} vs ${candidateItemMeta.canonicalCategory}`;
  }

  factors.push({
    factor: 'Item & Category',
    category: 'item',
    weight: 30,
    earned: itemEarned,
    status: itemStatus,
    explanation: itemExplanation
  });

  // ==========================================
  // 2. Description & Keywords (Weight: 20)
  // ==========================================
  const targetDescTokens = tokenizeText(target.description);
  const candidateDescTokens = tokenizeText(candidate.description);

  let descEarned = 0;
  let descStatus: FactorScore['status'] = 'neutral';
  let descExplanation = '';

  const allTokens = Array.from(new Set([...targetDescTokens, ...candidateDescTokens]));
  const sharedTokens = targetDescTokens.filter(t => candidateDescTokens.includes(t));

  if (targetDescTokens.length === 0 || candidateDescTokens.length === 0) {
    descEarned = 0;
    descStatus = 'missing';
    descExplanation = 'Limited or empty description provided in one of the reports';
  } else if (allTokens.length > 0) {
    const jaccard = sharedTokens.length / allTokens.length;

    // Distinguishing feature bonus words
    const distinctiveKeywords = ['charger', 'sticker', 'zipper', 'scratch', 'crack', 'initial', 'strap', 'logo', 'keychain', 'case', 'cable'];
    const sharedDistinctive = sharedTokens.filter(t => distinctiveKeywords.includes(t));

    if (jaccard >= 0.4 || sharedTokens.length >= 4) {
      descEarned = 20;
      descStatus = 'match';
      descExplanation = `High description overlap (${sharedTokens.slice(0, 5).join(', ')})`;
    } else if (jaccard >= 0.2 || sharedTokens.length >= 2 || sharedDistinctive.length >= 1) {
      descEarned = Math.min(20, 12 + (sharedDistinctive.length * 4));
      descStatus = 'partial';
      descExplanation = `Shared descriptive terms: ${sharedTokens.join(', ')}`;
    } else if (sharedTokens.length === 1) {
      descEarned = 6;
      descStatus = 'partial';
      descExplanation = `Minor description overlap on term "${sharedTokens[0]}"`;
    } else {
      descEarned = 0;
      descStatus = 'neutral';
      descExplanation = 'No significant overlapping keywords in descriptions';
    }
  }

  factors.push({
    factor: 'Description Details',
    category: 'description',
    weight: 20,
    earned: descEarned,
    status: descStatus,
    explanation: descExplanation
  });

  // ==========================================
  // 3. Location Proximity (Weight: 20)
  // ==========================================
  const targetLoc = normalizeLocation(target.location);
  const candidateLoc = normalizeLocation(candidate.location);

  let locEarned = 0;
  let locStatus: FactorScore['status'] = 'neutral';
  let locExplanation = '';

  if (!targetLoc.raw || !candidateLoc.raw) {
    locEarned = 0;
    locStatus = 'missing';
    locExplanation = 'Location missing in one or both reports (neutral - no penalty)';
  } else if (targetLoc.landmark && candidateLoc.landmark && targetLoc.landmark === candidateLoc.landmark) {
    locEarned = 20;
    locStatus = 'match';
    locExplanation = `Same campus location: "${targetLoc.landmark.replace(/_/g, ' ')}"`;
  } else if (targetLoc.zone && candidateLoc.zone && targetLoc.zone === candidateLoc.zone) {
    locEarned = 16;
    locStatus = 'match';
    locExplanation = `Nearby campus zone: "${targetLoc.raw}" and "${candidateLoc.raw}"`;
  } else {
    const sharedLocTokens = targetLoc.tokens.filter(t => candidateLoc.tokens.includes(t));
    if (sharedLocTokens.length > 0) {
      locEarned = 12;
      locStatus = 'partial';
      locExplanation = `Partial location match on terms: ${sharedLocTokens.join(', ')}`;
    } else {
      locEarned = 0;
      locStatus = 'neutral';
      locExplanation = `Different locations reported ("${targetLoc.raw}" vs "${candidateLoc.raw}")`;
    }
  }

  factors.push({
    factor: 'Location Proximity',
    category: 'location',
    weight: 20,
    earned: locEarned,
    status: locStatus,
    explanation: locExplanation
  });

  // ==========================================
  // 4. Date / Time Proximity (Weight: 15)
  // ==========================================
  let dateEarned = 0;
  let dateStatus: FactorScore['status'] = 'neutral';
  let dateExplanation = '';

  try {
    const lostDate = new Date(lostReport.event_date);
    const foundDate = new Date(foundReport.event_date);

    if (isNaN(lostDate.getTime()) || isNaN(foundDate.getTime())) {
      dateEarned = 0;
      dateStatus = 'missing';
      dateExplanation = 'Date not specified or invalid format';
    } else {
      const diffMs = foundDate.getTime() - lostDate.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        // Chronological conflict: Item reported found before it was lost
        dateEarned = 0;
        penalties += 15;
        dateStatus = 'conflict';
        dateExplanation = `Chronological conflict: Item reported found ${Math.abs(diffDays)} day(s) before reported lost date`;
      } else if (diffDays === 0) {
        // Same day
        const timeOrder = getTimePeriodOrder(lostReport.time_period, foundReport.time_period);
        if (timeOrder === 'logical_order' || timeOrder === 'same_period') {
          dateEarned = 15;
          dateStatus = 'match';
          dateExplanation = `Reported on the same day (${lostReport.event_date}) with aligned time periods (${lostReport.time_period || 'any'} → ${foundReport.time_period || 'any'})`;
        } else if (timeOrder === 'reverse_order') {
          dateEarned = 8;
          dateStatus = 'partial';
          dateExplanation = `Reported on the same day, but time periods show minor discrepancy (${lostReport.time_period} vs ${foundReport.time_period})`;
        } else {
          dateEarned = 14;
          dateStatus = 'match';
          dateExplanation = `Reported on the exact same date (${lostReport.event_date})`;
        }
      } else if (diffDays === 1) {
        dateEarned = 12;
        dateStatus = 'match';
        dateExplanation = 'Found 1 day after reported lost date';
      } else if (diffDays <= 3) {
        dateEarned = 10;
        dateStatus = 'partial';
        dateExplanation = `Found ${diffDays} days after reported lost date`;
      } else if (diffDays <= 7) {
        dateEarned = 7;
        dateStatus = 'partial';
        dateExplanation = `Found within 1 week (${diffDays} days after lost date)`;
      } else if (diffDays <= 14) {
        dateEarned = 4;
        dateStatus = 'partial';
        dateExplanation = `Found ~2 weeks later (${diffDays} days gap; possible if uncollected)`;
      } else {
        dateEarned = 2;
        dateStatus = 'neutral';
        dateExplanation = `Large time gap (${diffDays} days later)`;
      }
    }
  } catch {
    dateEarned = 0;
    dateStatus = 'missing';
    dateExplanation = 'Unable to parse dates';
  }

  factors.push({
    factor: 'Date & Time Proximity',
    category: 'date_time',
    weight: 15,
    earned: dateEarned,
    status: dateStatus,
    explanation: dateExplanation
  });

  // ==========================================
  // 5. Color Similarity (Weight: 10)
  // ==========================================
  const targetColor = normalizeColor(target.color);
  const candidateColor = normalizeColor(candidate.color);

  let colorEarned = 0;
  let colorStatus: FactorScore['status'] = 'neutral';
  let colorExplanation = '';

  if (!targetColor.raw || !candidateColor.raw) {
    colorEarned = 0;
    colorStatus = 'missing';
    colorExplanation = 'Color not specified on one or both reports (neutral - no penalty)';
  } else if (targetColor.family && candidateColor.family && targetColor.family === candidateColor.family) {
    if (targetColor.raw === candidateColor.raw) {
      colorEarned = 10;
      colorStatus = 'match';
      colorExplanation = `Exact color match: "${targetColor.raw}"`;
    } else {
      colorEarned = 8;
      colorStatus = 'match';
      colorExplanation = `Compatible color family: "${targetColor.raw}" and "${candidateColor.raw}"`;
    }
  } else {
    // Explicit color conflict
    colorEarned = 0;
    penalties += 5;
    colorStatus = 'conflict';
    colorExplanation = `Color disagreement: "${targetColor.raw}" vs "${candidateColor.raw}" (-5 pt penalty)`;
  }

  factors.push({
    factor: 'Color Similarity',
    category: 'color',
    weight: 10,
    earned: colorEarned,
    status: colorStatus,
    explanation: colorExplanation
  });

  // ==========================================
  // 6. Brand & Distinctive Details (Weight: 5)
  // ==========================================
  const targetBrand = cleanText(target.brand);
  const candidateBrand = cleanText(candidate.brand);
  const targetDetails = cleanText(target.distinctive_details);
  const candidateDetails = cleanText(candidate.distinctive_details);

  let brandEarned = 0;
  let brandStatus: FactorScore['status'] = 'neutral';
  let brandExplanation = '';

  // Check Brand
  let brandConflict = false;
  if (targetBrand && candidateBrand) {
    if (targetBrand === candidateBrand) {
      brandEarned += 3;
      brandStatus = 'match';
      brandExplanation = `Matching brand: "${target.brand}"`;
    } else {
      brandConflict = true;
      penalties += 8;
      brandStatus = 'conflict';
      brandExplanation = `Conflicting brands: "${target.brand}" vs "${candidate.brand}" (-8 pt penalty)`;
    }
  } else if (!targetBrand && !candidateBrand) {
    brandStatus = 'missing';
    brandExplanation = 'Brand not specified';
  } else {
    brandStatus = 'missing';
    brandExplanation = `Brand specified in only one report ("${target.brand || candidate.brand}")`;
  }

  // Check Distinctive Details
  if (targetDetails && candidateDetails) {
    const detailTargetTokens = tokenizeText(targetDetails);
    const detailCandTokens = tokenizeText(candidateDetails);
    const sharedDetailTokens = detailTargetTokens.filter(t => detailCandTokens.includes(t));

    if (sharedDetailTokens.length > 0) {
      brandEarned = Math.min(5, brandEarned + 3);
      if (brandStatus !== 'conflict') {
        brandStatus = 'match';
        brandExplanation += (brandExplanation ? '. ' : '') + `Matching distinctive details (${sharedDetailTokens.join(', ')})`;
      }
    }
  }

  factors.push({
    factor: 'Brand & Distinctive Details',
    category: 'brand_details',
    weight: 5,
    earned: brandEarned,
    status: brandStatus,
    explanation: brandExplanation || 'No distinctive details provided'
  });

  // ==========================================
  // 7. Total Score & Confidence Level
  // ==========================================
  const sumEarned = factors.reduce((sum, f) => sum + f.earned, 0);
  const totalScore = Math.max(0, Math.min(100, Math.round(sumEarned - penalties)));

  let confidence: ConfidenceLevel = 'weak';
  if (totalScore >= 75) {
    confidence = 'strong';
  } else if (totalScore >= 50) {
    confidence = 'possible';
  } else {
    confidence = 'weak';
  }

  const matchingFactors = factors.filter(f => f.status === 'match' || (f.status === 'partial' && f.earned > 0)).map(f => f.explanation);
  const conflictingFactors = factors.filter(f => f.status === 'conflict').map(f => f.explanation);
  const missingFactors = factors.filter(f => f.status === 'missing').map(f => f.explanation);

  const summary = generateMatchSummary(totalScore, confidence, factors, target, candidate);

  const explanation: MatchExplanation = {
    totalScore,
    confidence,
    matchingFactors,
    conflictingFactors,
    missingFactors,
    summary,
    factorBreakdown: factors
  };

  return {
    totalScore,
    confidence,
    factors,
    explanation
  };
}

/**
 * Helper to assess time period alignment within the same day
 */
function getTimePeriodOrder(
  lostPeriod?: string | null,
  foundPeriod?: string | null
): 'logical_order' | 'same_period' | 'reverse_order' | 'unknown' {
  if (!lostPeriod || !foundPeriod || lostPeriod === 'unknown' || foundPeriod === 'unknown') {
    return 'unknown';
  }

  if (lostPeriod === foundPeriod) {
    return 'same_period';
  }

  const periodOrder: Record<string, number> = {
    morning: 1,
    afternoon: 2,
    evening: 3,
    night: 4
  };

  const lostRank = periodOrder[lostPeriod];
  const foundRank = periodOrder[foundPeriod];

  if (lostRank && foundRank) {
    return foundRank >= lostRank ? 'logical_order' : 'reverse_order';
  }

  return 'unknown';
}
