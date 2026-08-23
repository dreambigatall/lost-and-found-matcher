export type ReportType = 'lost' | 'found';
export type ReportStatus = 'open' | 'matched' | 'resolved' | 'closed';
export type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night' | 'unknown';
export type ConfidenceLevel = 'strong' | 'possible' | 'weak';

export interface Report {
  id: string;
  type: ReportType;
  item_name: string;
  category: string;
  description: string;
  color?: string | null;
  brand?: string | null;
  location?: string | null;
  event_date: string; // YYYY-MM-DD
  time_period?: TimePeriod | null;
  distinctive_details?: string | null;
  contact_info?: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
}

export type CreateReportDTO = Omit<Report, 'id' | 'created_at' | 'updated_at' | 'status'> & {
  status?: ReportStatus;
};

export type UpdateReportDTO = Partial<Omit<Report, 'id' | 'created_at' | 'updated_at'>>;

export interface FactorScore {
  factor: string;
  category: 'item' | 'description' | 'location' | 'date_time' | 'color' | 'brand_details';
  weight: number;
  earned: number;
  status: 'match' | 'partial' | 'conflict' | 'neutral' | 'missing';
  explanation: string;
}

export interface MatchExplanation {
  totalScore: number;
  confidence: ConfidenceLevel;
  matchingFactors: string[];
  conflictingFactors: string[];
  missingFactors: string[];
  summary: string;
  factorBreakdown: FactorScore[];
}

export interface MatchCandidate {
  targetReport: Report;
  candidateReport: Report;
  score: number;
  confidence: ConfidenceLevel;
  explanation: MatchExplanation;
}

export interface GlobalMatchPair {
  id: string;
  lostReport: Report;
  foundReport: Report;
  score: number;
  confidence: ConfidenceLevel;
  explanation: MatchExplanation;
}
