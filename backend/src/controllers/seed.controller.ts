import { Request, Response } from 'express';
import { reportRepository } from '../repositories/report.repository';
import { SEED_REPORTS } from '../data/seedData';

export class SeedController {
  /**
   * POST /api/seed - Resets DB and populates with realistic assessment scenarios
   */
  seedDatabase(req: Request, res: Response) {
    try {
      reportRepository.clearAll();
      const created = reportRepository.createMany(SEED_REPORTS);

      return res.status(200).json({
        message: 'Database seeded successfully with benchmark scenarios',
        count: created.length,
        reports: created
      });
    } catch (err) {
      console.error('Error seeding database:', err);
      return res.status(500).json({ error: 'Failed to seed database' });
    }
  }
}

export const seedController = new SeedController();
