import { Report, CreateReportInput, ReportStatus, MatchCandidate, GlobalMatchPair, ReportType } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(message: string, status: number, details?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json();

    if (!res.ok) {
      throw new ApiError(
        data.error || `Request failed with status ${res.status}`,
        res.status,
        data.details
      );
    }

    return data;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    // Network failure / server offline
    throw new ApiError(
      'Unable to connect to backend server. Ensure backend is running on http://localhost:5000.',
      0
    );
  }
}

export const api = {
  // Reports
  async getReports(filters: {
    type?: ReportType;
    status?: ReportStatus;
    category?: string;
    search?: string;
  } = {}): Promise<{ total: number; reports: Report[] }> {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);

    const query = params.toString() ? `?${params.toString()}` : '';
    return request<{ total: number; reports: Report[] }>(`/reports${query}`);
  },

  async getReportById(id: string): Promise<{ report: Report }> {
    return request<{ report: Report }>(`/reports/${id}`);
  },

  async createReport(input: CreateReportInput): Promise<{ message: string; report: Report }> {
    return request<{ message: string; report: Report }>('/reports', {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },

  async updateReportStatus(id: string, status: ReportStatus): Promise<{ message: string; report: Report }> {
    return request<{ message: string; report: Report }>(`/reports/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  // Matches
  async getMatchesForReport(id: string, minScore: number = 30): Promise<{
    reportId: string;
    reportType: ReportType;
    totalMatches: number;
    matches: MatchCandidate[];
  }> {
    return request(`/reports/${id}/matches?minScore=${minScore}`);
  },

  async getGlobalMatches(minScore: number = 30): Promise<{
    totalPairs: number;
    pairs: GlobalMatchPair[];
  }> {
    return request(`/matches?minScore=${minScore}`);
  },

  // Seeding
  async seedDatabase(): Promise<{ message: string; count: number; reports: Report[] }> {
    return request('/seed', { method: 'POST' });
  }
};
