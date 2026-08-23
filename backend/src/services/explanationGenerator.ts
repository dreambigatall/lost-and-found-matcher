import { ConfidenceLevel, FactorScore, Report } from '../types';

/**
 * Generates a transparent, professional natural-language summary of a match evaluation.
 */
export function generateMatchSummary(
  totalScore: number,
  confidence: ConfidenceLevel,
  factors: FactorScore[],
  target: Report,
  candidate: Report
): string {
  const parts: string[] = [];

  const confidenceLabels: Record<ConfidenceLevel, string> = {
    strong: 'Strong potential match',
    possible: 'Possible match worth reviewing',
    weak: 'Weak potential match'
  };

  const prefix = `${confidenceLabels[confidence]} (${totalScore}%)`;

  const itemFactor = factors.find(f => f.category === 'item');
  const descFactor = factors.find(f => f.category === 'description');
  const locFactor = factors.find(f => f.category === 'location');
  const dateFactor = factors.find(f => f.category === 'date_time');
  const colorFactor = factors.find(f => f.category === 'color');
  const brandFactor = factors.find(f => f.category === 'brand_details');

  // Key matching factors
  if (itemFactor && itemFactor.earned >= 25) {
    parts.push('compatible item category');
  }

  if (colorFactor && colorFactor.status === 'match') {
    parts.push('matching or related colors');
  }

  if (locFactor && locFactor.status === 'match') {
    parts.push('same or adjacent campus location');
  }

  if (dateFactor && dateFactor.status === 'match') {
    parts.push('closely aligned date/time');
  }

  if (descFactor && descFactor.earned >= 12) {
    parts.push('high descriptive keyword similarity');
  }

  // Conflicts
  const conflicts: string[] = [];
  if (colorFactor && colorFactor.status === 'conflict') {
    conflicts.push('conflicting colors');
  }
  if (brandFactor && brandFactor.status === 'conflict') {
    conflicts.push('conflicting brand names');
  }
  if (dateFactor && dateFactor.status === 'conflict') {
    conflicts.push('item reported found before lost date');
  }

  // Missing
  const missing: string[] = [];
  if (colorFactor && colorFactor.status === 'missing') {
    missing.push('color');
  }
  if (locFactor && locFactor.status === 'missing') {
    missing.push('location');
  }

  let text = `${prefix}: `;

  if (parts.length > 0) {
    text += `Reports share ${parts.join(', ')}.`;
  } else {
    text += 'Reports share limited common characteristics.';
  }

  if (conflicts.length > 0) {
    text += ` Note contradictions detected in ${conflicts.join(' and ')}, which reduced the confidence score.`;
  }

  if (missing.length > 0) {
    text += ` Key details such as ${missing.join(' and ')} were omitted in one or both reports and could not be verified.`;
  }

  return text;
}
