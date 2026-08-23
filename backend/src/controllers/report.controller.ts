import { Request, Response } from 'express';
import { reportRepository } from '../repositories/report.repository';
import { createReportSchema, updateReportStatusSchema } from '../validation/report.validator';
import { ReportType, ReportStatus } from '../types';

export class ReportController {
  /**
   * POST /api/reports - Creates a new lost or found report
   */
  create(req: Request, res: Response) {
    try {
      const parseResult = createReportSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          error: 'Validation failed',
          details: parseResult.error.flatten().fieldErrors
        });
      }

      const report = reportRepository.create({
        ...parseResult.data,
        item_name: parseResult.data.item_name || parseResult.data.category || 'Item',
        category: parseResult.data.category || 'other'
      });

      return res.status(201).json({
        message: 'Report created successfully',
        report
      });
    } catch (err) {
      console.error('Error creating report:', err);
      return res.status(500).json({ error: 'Internal server error while creating report' });
    }
  }

  /**
   * GET /api/reports - Lists reports with optional filters
   */
  list(req: Request, res: Response) {
    try {
      const { type, status, category, search } = req.query;

      const reports = reportRepository.findAll({
        type: type as ReportType | undefined,
        status: status as ReportStatus | undefined,
        category: category as string | undefined,
        search: search as string | undefined
      });

      return res.json({
        total: reports.length,
        reports
      });
    } catch (err) {
      console.error('Error listing reports:', err);
      return res.status(500).json({ error: 'Internal server error while retrieving reports' });
    }
  }

  /**
   * GET /api/reports/:id - Retrieves a single report by ID
   */
  getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const report = reportRepository.findById(id);

      if (!report) {
        return res.status(404).json({ error: `Report with ID '${id}' not found` });
      }

      return res.json({ report });
    } catch (err) {
      console.error('Error getting report:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * PATCH /api/reports/:id/status - Updates a report's status
   */
  updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const parseResult = updateReportStatusSchema.safeParse(req.body);

      if (!parseResult.success) {
        return res.status(400).json({
          error: 'Invalid status',
          details: parseResult.error.flatten().fieldErrors
        });
      }

      const updated = reportRepository.updateStatus(id, parseResult.data.status);
      if (!updated) {
        return res.status(404).json({ error: `Report with ID '${id}' not found` });
      }

      return res.json({
        message: 'Status updated successfully',
        report: updated
      });
    } catch (err) {
      console.error('Error updating report status:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export const reportController = new ReportController();
