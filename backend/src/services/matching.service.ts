import { reportRepository } from '../repositories/report.repository';
import { Report, MatchCandidate, GlobalMatchPair } from '../types';
import { evaluateCandidateEligibility } from './candidateFilter';
import { calculateMatchScore } from './scoringEngine';

export class MatchingService {
  /**
   * Finds and ranks potential matches for a single specific report
   */
  findMatchesForReport(targetReport: Report, minScoreThreshold: number = 30): MatchCandidate[] {
    // 1. Fetch opposite report type from database
    const oppositeType = targetReport.type === 'lost' ? 'found' : 'lost';
    const allOpposites = reportRepository.findAll({ type: oppositeType });

    const matches: MatchCandidate[] = [];

    // 2. Filter & Score candidates
    for (const candidate of allOpposites) {
      // Hard Candidate Filter
      const filterResult = evaluateCandidateEligibility(targetReport, candidate);
      if (!filterResult.eligible) {
        continue;
      }

      // Soft Weighted Score
      const scoreResult = calculateMatchScore(targetReport, candidate);

      // Score threshold cutoff (< 30 is not presented as a potential match)
      if (scoreResult.totalScore >= minScoreThreshold) {
        matches.push({
          targetReport,
          candidateReport: candidate,
          score: scoreResult.totalScore,
          confidence: scoreResult.confidence,
          explanation: scoreResult.explanation
        });
      }
    }

    // 3. Rank descending by score
    return matches.sort((a, b) => b.score - a.score);
  }

  /**
   * Finds all potential matching pairs across the entire system
   */
  findAllGlobalMatches(minScoreThreshold: number = 30): GlobalMatchPair[] {
    const openLostReports = reportRepository.findAll({ type: 'lost', status: 'open' });
    const openFoundReports = reportRepository.findAll({ type: 'found', status: 'open' });

    const pairs: GlobalMatchPair[] = [];
    const seenPairs = new Set<string>();

    for (const lost of openLostReports) {
      for (const found of openFoundReports) {
        const pairKey = `${lost.id}:::${found.id}`;
        if (seenPairs.has(pairKey)) continue;

        const filterResult = evaluateCandidateEligibility(lost, found);
        if (!filterResult.eligible) continue;

        const scoreResult = calculateMatchScore(lost, found);
        if (scoreResult.totalScore >= minScoreThreshold) {
          seenPairs.add(pairKey);
          pairs.push({
            id: `${lost.id}-${found.id}`,
            lostReport: lost,
            foundReport: found,
            score: scoreResult.totalScore,
            confidence: scoreResult.confidence,
            explanation: scoreResult.explanation
          });
        }
      }
    }

    // Rank descending by score
    return pairs.sort((a, b) => b.score - a.score);
  }
}

export const matchingService = new MatchingService();
