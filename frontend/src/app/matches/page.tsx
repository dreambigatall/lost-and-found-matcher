'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { GlobalMatchPair, ConfidenceLevel } from '@/lib/types';
import { ScoreRing } from '@/components/ScoreRing';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { EmptyState } from '@/components/EmptyState';
import { formatDate } from '@/lib/utils';
import {
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MapPin,
  Calendar,
  ExternalLink,
  Info,
  Layers
} from 'lucide-react';

export default function GlobalMatchesPage() {
  const [pairs, setPairs] = useState<GlobalMatchPair[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confidenceFilter, setConfidenceFilter] = useState<ConfidenceLevel | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getGlobalMatches(30);
      setPairs(res.pairs);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve match pairs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const filteredPairs = pairs.filter((p) => {
    if (confidenceFilter === 'all') return true;
    return p.confidence === confidenceFilter;
  });

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Campus-wide Match Explorer</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Potential Match Pairs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review side-by-side comparison of active lost items paired with discovered found items.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center bg-white border border-slate-200 p-1 rounded-2xl shadow-sm text-xs font-semibold">
          {(['all', 'strong', 'possible', 'weak'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setConfidenceFilter(lvl)}
              className={`px-3 py-1.5 rounded-xl capitalize transition ${
                confidenceFilter === lvl
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {lvl === 'all' ? 'All Matches' : `${lvl} (Score)`}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Global Pairs */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center">
          <p className="text-sm font-semibold text-rose-800">{error}</p>
        </div>
      ) : filteredPairs.length === 0 ? (
        <EmptyState
          title="No match pairs found"
          description="There are currently no active lost-and-found pairs meeting this confidence filter."
          icon={<Sparkles className="w-6 h-6 text-slate-400" />}
        />
      ) : (
        <div className="space-y-6">
          {filteredPairs.map((pair) => {
            const isExpanded = expandedId === pair.id;
            const { lostReport, foundReport, score, confidence, explanation } = pair;

            return (
              <div
                key={pair.id}
                className="bg-white rounded-3xl border border-slate-200 card-shadow p-6 sm:p-8 transition space-y-6"
              >
                {/* Header with Score & Confidence */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center space-x-4">
                    <ScoreRing score={score} confidence={confidence} size={64} strokeWidth={6} />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <ConfidenceBadge confidence={confidence} size="md" />
                      </div>
                      <p className="text-xs font-semibold text-slate-700">
                        {explanation.summary}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setExpandedId(isExpanded ? null : pair.id)}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 self-end sm:self-center"
                  >
                    <span>{isExpanded ? 'Hide Factor Breakdown' : 'Inspect Score Factors'}</span>
                  </button>
                </div>

                {/* Side-by-Side Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                  {/* Lost Item (Left) */}
                  <div className="bg-rose-50/40 border border-rose-100 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                        Lost Report
                      </span>
                      <Link
                        href={`/reports/${lostReport.id}`}
                        className="text-xs font-semibold text-rose-700 hover:underline inline-flex items-center gap-1"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{lostReport.item_name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed italic">"{lostReport.description}"</p>

                    <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-rose-100/60">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{lostReport.location || 'Location unspecified'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Lost on {formatDate(lostReport.event_date)} ({lostReport.time_period || 'any'})</span>
                      </div>
                      {lostReport.color && (
                        <div className="text-[11px] text-slate-600 font-medium">
                          Color: <span className="capitalize">{lostReport.color}</span> {lostReport.brand ? `• ${lostReport.brand}` : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Found Item (Right) */}
                  <div className="bg-teal-50/40 border border-teal-100 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                        Found Report
                      </span>
                      <Link
                        href={`/reports/${foundReport.id}`}
                        className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{foundReport.item_name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed italic">"{foundReport.description}"</p>

                    <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-teal-100/60">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{foundReport.location || 'Location unspecified'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Found on {formatDate(foundReport.event_date)} ({foundReport.time_period || 'any'})</span>
                      </div>
                      {foundReport.color && (
                        <div className="text-[11px] text-slate-600 font-medium">
                          Color: <span className="capitalize">{foundReport.color}</span> {foundReport.brand ? `• ${foundReport.brand}` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Collapsible Factor Breakdown */}
                {isExpanded && (
                  <div className="pt-4 border-t border-slate-100 space-y-3 animate-fadeIn">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Factor-by-Factor Evaluation
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {explanation.matchingFactors.map((m, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-900 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </div>
                      ))}

                      {explanation.conflictingFactors.map((c, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </div>
                      ))}

                      {explanation.missingFactors.map((msg, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-slate-100 text-slate-700 flex items-start gap-2">
                          <HelpCircle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                          <span>{msg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
