'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Report, MatchCandidate, ReportStatus } from '@/lib/types';
import { MatchCard } from '@/components/MatchCard';
import { EmptyState } from '@/components/EmptyState';
import { formatDate, getStatusBadge, getTypeBadge } from '@/lib/utils';
import {
  ArrowLeft,
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Palette,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

function ReportDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const reportId = params.id as string;

  const isNewlyCreated = searchParams.get('created') === 'true';

  const [report, setReport] = useState<Report | null>(null);
  const [matches, setMatches] = useState<MatchCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [minScore, setMinScore] = useState<number>(30);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchReportAndMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const repRes = await api.getReportById(reportId);
      setReport(repRes.report);

      setMatchingLoading(true);
      const matchRes = await api.getMatchesForReport(reportId, minScore);
      setMatches(matchRes.matches);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch report');
    } finally {
      setLoading(false);
      setMatchingLoading(false);
    }
  };

  useEffect(() => {
    if (reportId) {
      fetchReportAndMatches();
    }
  }, [reportId, minScore]);

  const handleStatusChange = async (newStatus: ReportStatus) => {
    try {
      setStatusUpdating(true);
      const res = await api.updateReportStatus(reportId, newStatus);
      setReport(res.report);
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 rounded" />
        <div className="h-64 bg-slate-200 rounded-3xl" />
        <div className="h-96 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800">Report Not Found</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">{error || 'The requested report could not be found.'}</p>
        <Link
          href="/reports"
          className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Reports</span>
        </Link>
      </div>
    );
  }

  const typeMeta = getTypeBadge(report.type);
  const statusMeta = getStatusBadge(report.status);

  return (
    <div className="space-y-8">
      {/* Main Report Card */}
      {isNewlyCreated && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-800 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">
              Report submitted successfully! The algorithm has analyzed all potential {report.type === 'lost' ? 'found' : 'lost'} candidates below.
            </span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${typeMeta.className}`}>
                {typeMeta.label}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusMeta.className}`}>
                {statusMeta.label}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {report.item_name}
            </h1>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md inline-block mt-2">
              {report.category.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Status Changer */}
          <div className="flex items-center space-x-2 self-start">
            <span className="text-xs font-medium text-slate-400">Status:</span>
            <select
              value={report.status}
              disabled={statusUpdating}
              onChange={(e) => handleStatusChange(e.target.value as ReportStatus)}
              className="text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
            >
              <option value="open">Open</option>
              <option value="matched">Potential Match</option>
              <option value="resolved">Resolved / Returned</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Description
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/70 rounded-2xl p-4 border border-slate-100">
            {report.description}
          </p>
        </div>

        {/* Structured Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
            <span className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              Event Date
            </span>
            <span className="font-bold text-slate-800">{formatDate(report.event_date)}</span>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
            <span className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
              <Clock className="w-3.5 h-3.5" />
              Time Period
            </span>
            <span className="font-bold text-slate-800 capitalize">
              {report.time_period && report.time_period !== 'unknown' ? report.time_period : 'Unspecified'}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
            <span className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
              <MapPin className="w-3.5 h-3.5" />
              Location
            </span>
            <span className="font-bold text-slate-800 truncate block">
              {report.location || 'Unspecified'}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
            <span className="text-slate-400 flex items-center gap-1 mb-1 font-medium">
              <Palette className="w-3.5 h-3.5" />
              Color & Brand
            </span>
            <span className="font-bold text-slate-800 capitalize">
              {report.color || 'No color'} {report.brand ? `• ${report.brand}` : ''}
            </span>
          </div>
        </div>

        {/* Distinctive details and contact info */}
        {(report.distinctive_details || report.contact_info) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            {report.distinctive_details && (
              <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/60">
                <span className="font-bold text-amber-900 block mb-1">Distinctive Markings</span>
                <span className="text-amber-800">{report.distinctive_details}</span>
              </div>
            )}
            {report.contact_info && (
              <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200/60">
                <span className="font-bold text-indigo-900 block mb-1">Contact Reference</span>
                <span className="text-indigo-800">{report.contact_info}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Potential Matches Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Potential {report.type === 'lost' ? 'Found' : 'Lost'} Matches
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranked candidates of opposite type scored via 100-point explainable weighted model
            </p>
          </div>

          {/* Filter Threshold */}
          <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs shadow-sm">
            <span className="font-semibold text-slate-600">Threshold:</span>
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="font-bold text-indigo-600 bg-transparent focus:outline-none"
            >
              <option value="30">All &ge; 30% (Weak+)</option>
              <option value="50">Only &ge; 50% (Possible+)</option>
              <option value="75">Only &ge; 75% (Strong only)</option>
            </select>
          </div>
        </div>

        {/* Matches list */}
        {matchingLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-44 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <EmptyState
            title="No potential matches found"
            description={`No open ${report.type === 'lost' ? 'found' : 'lost'} items currently meet the ${minScore}% match confidence threshold.`}
            icon={<Sparkles className="w-6 h-6 text-slate-400" />}
            action={
              minScore > 30 ? (
                <button
                  onClick={() => setMinScore(30)}
                  className="px-3.5 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition"
                >
                  Lower threshold to 30%
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-4">
            {matches.map((candidate) => (
              <MatchCard key={candidate.candidateReport.id} match={candidate} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ReportDetailPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      <div className="flex items-center justify-between">
        <Link
          href="/reports"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all reports</span>
        </Link>
      </div>

      <Suspense fallback={<div className="h-96 bg-white rounded-3xl border border-slate-200 animate-pulse" />}>
        <ReportDetailContent />
      </Suspense>
    </div>
  );
}
