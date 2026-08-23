import { Request, Response } from 'express';
import { reportRepository } from '../repositories/report.repository';
import { matchingService } from '../services/matching.service';

export class MatchController {
  /**
   * GET /api/reports/:id/matches - Computes matches for a specific report
   */
  getMatchesForReport(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { minScore } = req.query;

      const report = reportRepository.findById(id);
      if (!report) {
        return res.status(404).json({ error: `Report with ID '${id}' not found` });
      }

      const threshold = minScore ? parseInt(minScore as string, 10) : 30;
      const matches = matchingService.findMatchesForReport(report, isNaN(threshold) ? 30 : threshold);

      return res.json({
        reportId: id,
        reportType: report.type,
        totalMatches: matches.length,
        matches
      });
    } catch (err) {
      console.error('Error calculating matches for report:', err);
      return res.status(500).json({ error: 'Internal server error while calculating matches' });
    }
  }

  /**
   * GET /api/matches - Retrieves all system-wide matching pairs
   */
  getGlobalMatches(req: Request, res: Response) {
    try {
      const { minScore } = req.query;
      const threshold = minScore ? parseInt(minScore as string, 10) : 30;
      const pairs = matchingService.findAllGlobalMatches(isNaN(threshold) ? 30 : threshold);

      return res.json({
        totalPairs: pairs.length,
        pairs
      });
    } catch (err) {
      console.error('Error calculating global matches:', err);
      return res.status(500).json({ error: 'Internal server error while retrieving matches' });
    }
  }
}

export const matchController = new MatchController();
