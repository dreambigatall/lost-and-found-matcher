'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MatchCandidate } from '@/lib/types';
import { ScoreRing } from './ScoreRing';
import { ConfidenceBadge } from './ConfidenceBadge';
import { formatDate, getTypeBadge } from '@/lib/utils';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Calendar,
  ExternalLink,
  Info
} from 'lucide-react';

interface MatchCardProps {
  match: MatchCandidate;
}

export function MatchCard({ match }: MatchCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { candidateReport, score, confidence, explanation } = match;
  const candidateTypeBadge = getTypeBadge(candidateReport.type);

  return (
    <div className="bg-white rounded-xl border border-slate-200 card-shadow p-6 transition">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        {/* Left: Score ring + title info */}
        <div className="flex items-center space-x-4">
          <ScoreRing score={score} confidence={confidence} size={70} strokeWidth={6} />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ConfidenceBadge confidence={confidence} size="sm" />
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${candidateTypeBadge.className}`}>
                {candidateTypeBadge.label}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 line-clamp-1">
              {candidateReport.item_name}
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {candidateReport.location || 'Location unspecified'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formatDate(candidateReport.event_date)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick actions */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <Link
            href={`/reports/${candidateReport.id}`}
            className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            <span>View Report</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Description Snippet */}
      <div className="py-3 text-xs text-slate-600 bg-slate-50 rounded-lg p-3 my-3">
        <span className="font-semibold text-slate-700">Candidate Description: </span>
        "{candidateReport.description}"
      </div>

      {/* Natural Language Rationale */}
      <div className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed mb-3">
        <Info className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
        <p className="font-medium text-slate-800">{explanation.summary}</p>
      </div>

      {/* Factor Breakdown Accordion Toggle */}
      <div className="pt-2">
        <button
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
        >
          <span>{expanded ? 'Hide scoring breakdown' : 'Why did this match? (View scoring factors)'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {expanded && (
          <div className="mt-4 space-y-3 pt-3 border-t border-slate-100 animate-fadeIn">
            {/* Matching Factors */}
            {explanation.matchingFactors.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Positive Matching Factors
                </h4>
                <ul className="space-y-1">
                  {explanation.matchingFactors.map((fact, idx) => (
                    <li key={idx} className="text-xs text-slate-700 bg-emerald-50/70 border border-emerald-100 rounded-md px-2.5 py-1">
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Conflicting Factors */}
            {explanation.conflictingFactors.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  Conflicting Contradictions & Penalties
                </h4>
                <ul className="space-y-1">
                  {explanation.conflictingFactors.map((conflict, idx) => (
                    <li key={idx} className="text-xs text-rose-900 bg-rose-50 border border-rose-200 rounded-md px-2.5 py-1">
                      {conflict}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Missing Factors */}
            {explanation.missingFactors.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  Unspecified / Missing Details (Neutral)
                </h4>
                <ul className="space-y-1">
                  {explanation.missingFactors.map((missing, idx) => (
                    <li key={idx} className="text-xs text-slate-600 bg-slate-100 rounded-md px-2.5 py-1">
                      {missing}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Factor Table */}
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-[11px] text-slate-600 border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-semibold">
                  <tr>
                    <th className="py-1.5 px-2 text-left">Factor</th>
                    <th className="py-1.5 px-2 text-center">Max Weight</th>
                    <th className="py-1.5 px-2 text-center">Earned Points</th>
                    <th className="py-1.5 px-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {explanation.factorBreakdown.map((f, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-1 px-2 font-medium">{f.factor}</td>
                      <td className="py-1 px-2 text-center text-slate-500">{f.weight} pts</td>
                      <td className="py-1 px-2 text-center font-bold text-slate-900">{f.earned} pts</td>
                      <td className="py-1 px-2 capitalize">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          f.status === 'match'
                            ? 'bg-emerald-100 text-emerald-800'
                            : f.status === 'partial'
                            ? 'bg-amber-100 text-amber-800'
                            : f.status === 'conflict'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
