'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Report, GlobalMatchPair } from '@/lib/types';
import { ReportCard } from '@/components/ReportCard';
import {
  Sparkles,
  PlusCircle,
  Search,
  CheckCircle2,
  HelpCircle,
  Shield,
  Layers,
  ArrowRight,
  Database
} from 'lucide-react';

export default function HomePage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [matches, setMatches] = useState<GlobalMatchPair[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [reportsData, matchesData] = await Promise.all([
        api.getReports(),
        api.getGlobalMatches(30)
      ]);
      setReports(reportsData.reports);
      setMatches(matchesData.pairs);
    } catch (err: any) {
      setError(err.message || 'Unable to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const lostCount = reports.filter((r) => r.type === 'lost').length;
  const foundCount = reports.filter((r) => r.type === 'found').length;
  const strongMatchCount = matches.filter((m) => m.confidence === 'strong').length;

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white p-8 sm:p-12 shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-semibold text-indigo-200 mb-4 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Intelligent Campus Lost & Found System</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight mb-4">
            Reconnecting Lost Items with Explainable Matching.
          </h1>

          <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed mb-8">
            Submit lost or found reports across campus. Our deterministic multi-factor algorithm scores category, location, date chronology, and distinctive details while explaining every match recommendation.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/reports/new?type=lost"
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/30 transition active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Lost Item</span>
            </Link>

            <Link
              href="/reports/new?type=found"
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl font-bold text-sm bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-900/30 transition active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Found Item</span>
            </Link>

            <Link
              href="/matches"
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm transition"
            >
              <Sparkles className="w-4 h-4 text-indigo-300" />
              <span>View All Matches ({matches.length})</span>
            </Link>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 -bottom-20 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* Stats Bar */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 card-shadow flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lost Reports</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-rose-600">{lostCount}</span>
            <span className="text-xs font-medium text-slate-400">Open items</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 card-shadow flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Found Reports</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-teal-600">{foundCount}</span>
            <span className="text-xs font-medium text-slate-400">Awaiting owner</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 card-shadow flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Potential Matches</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-indigo-600">{matches.length}</span>
            <span className="text-xs font-medium text-slate-400">Total pairs</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 card-shadow flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Strong Matches</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-emerald-600">{strongMatchCount}</span>
            <span className="text-xs font-medium text-slate-400">Score &ge; 75%</span>
          </div>
        </div>
      </section>

      {/* Algorithm Architecture Overview */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 card-shadow">
        <div className="max-w-3xl mb-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Transparent 100-Point Scoring Model
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Our algorithm scores multiple independent signals, applies strict penalties for direct contradictions, and keeps missing fields neutral.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
            <div className="text-indigo-600 font-extrabold text-lg">30%</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Item & Category</div>
            <div className="text-[11px] text-slate-500 mt-1">Synonyms & hard filters</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
            <div className="text-indigo-600 font-extrabold text-lg">20%</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Description</div>
            <div className="text-[11px] text-slate-500 mt-1">Keyword & feature overlap</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
            <div className="text-indigo-600 font-extrabold text-lg">20%</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Location</div>
            <div className="text-[11px] text-slate-500 mt-1">Campus landmark zones</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
            <div className="text-indigo-600 font-extrabold text-lg">15%</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Date & Time</div>
            <div className="text-[11px] text-slate-500 mt-1">Chronology & proximity</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
            <div className="text-indigo-600 font-extrabold text-lg">10%</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Color Family</div>
            <div className="text-[11px] text-slate-500 mt-1">Clustered hues vs conflicts</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
            <div className="text-indigo-600 font-extrabold text-lg">5%</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Brand & Details</div>
            <div className="text-[11px] text-slate-500 mt-1">Stickers, scratches, initials</div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium">
              <Shield className="w-4 h-4 text-emerald-600" />
              Missing info is neutral (no penalty)
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-rose-600" />
              Contradictions subtract score
            </span>
          </div>

          <Link
            href="/reports"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <span>Explore all reports in directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Recent Reports Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Campus Reports</h2>
            <p className="text-xs text-slate-500">Latest lost and found items submitted by students and faculty</p>
          </div>
          <Link
            href="/reports"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
          >
            <span>View All ({reports.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 bg-slate-200 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-center">
            <p className="text-sm font-semibold text-rose-800">{error}</p>
            <p className="text-xs text-rose-600 mt-1">Make sure the backend server is running with <code className="bg-rose-100 px-1 py-0.5 rounded font-mono">npm run dev</code> in <code className="font-mono">backend/</code>.</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white border border-slate-200 border-dashed rounded-2xl p-8 text-center">
            <Database className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No reports in database</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Get started by submitting a new report or loading benchmark sample scenarios.
            </p>
            <Link
              href="/reports/new"
              className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create First Report</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reports.slice(0, 6).map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
