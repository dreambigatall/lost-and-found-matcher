import { db } from '../config/database';
import { Report, CreateReportDTO, UpdateReportDTO, ReportType, ReportStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class ReportRepository {
  /**
   * Inserts a new report into the database
   */
  create(data: CreateReportDTO): Report {
    const id = uuidv4();
    const now = new Date().toISOString();
    const status: ReportStatus = data.status || 'open';

    const stmt = db.prepare(`
      INSERT INTO reports (
        id, type, item_name, category, description,
        color, brand, location, event_date, time_period,
        distinctive_details, contact_info, status,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?
      )
    `);

    stmt.run(
      id,
      data.type,
      data.item_name.trim(),
      data.category.trim(),
      data.description.trim(),
      data.color?.trim() || null,
      data.brand?.trim() || null,
      data.location?.trim() || null,
      data.event_date,
      data.time_period || 'unknown',
      data.distinctive_details?.trim() || null,
      data.contact_info?.trim() || null,
      status,
      now,
      now
    );

    return this.findById(id)!;
  }

  /**
   * Retrieves a report by ID
   */
  findById(id: string): Report | null {
    const stmt = db.prepare('SELECT * FROM reports WHERE id = ?');
    const row = stmt.get(id) as Report | undefined;
    return row || null;
  }

  /**
   * Lists reports with optional filtering by type, status, category, and search query
   */
  findAll(filters: {
    type?: ReportType;
    status?: ReportStatus;
    category?: string;
    search?: string;
  } = {}): Report[] {
    let query = 'SELECT * FROM reports WHERE 1=1';
    const params: (string | number)[] = [];

    if (filters.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters.search) {
      query += ` AND (
        item_name LIKE ? OR
        description LIKE ? OR
        location LIKE ? OR
        distinctive_details LIKE ?
      )`;
      const wild = `%${filters.search}%`;
      params.push(wild, wild, wild, wild);
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    return stmt.all(...params) as Report[];
  }

  /**
   * Updates an existing report
   */
  update(id: string, data: UpdateReportDTO): Report | null {
    const existing = this.findById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const updated = {
      ...existing,
      ...data,
      updated_at: now
    };

    const stmt = db.prepare(`
      UPDATE reports SET
        type = ?,
        item_name = ?,
        category = ?,
        description = ?,
        color = ?,
        brand = ?,
        location = ?,
        event_date = ?,
        time_period = ?,
        distinctive_details = ?,
        contact_info = ?,
        status = ?,
        updated_at = ?
      WHERE id = ?
    `);

    stmt.run(
      updated.type,
      updated.item_name,
      updated.category,
      updated.description,
      updated.color,
      updated.brand,
      updated.location,
      updated.event_date,
      updated.time_period,
      updated.distinctive_details,
      updated.contact_info,
      updated.status,
      now,
      id
    );

    return this.findById(id);
  }

  /**
   * Updates report status (e.g. open -> matched -> resolved -> closed)
   */
  updateStatus(id: string, status: ReportStatus): Report | null {
    return this.update(id, { status });
  }

  /**
   * Deletes all reports (useful for seeding / reset)
   */
  clearAll(): void {
    db.prepare('DELETE FROM reports').run();
  }

  /**
   * Inserts multiple reports (for seeding)
   */
  createMany(reports: CreateReportDTO[]): Report[] {
    const created: Report[] = [];
    const transaction = db.transaction((items: CreateReportDTO[]) => {
      for (const item of items) {
        created.push(this.create(item));
      }
    });
    transaction(reports);
    return created;
  }
}

export const reportRepository = new ReportRepository();
