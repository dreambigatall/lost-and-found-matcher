import Link from 'next/link';
import { Report } from '@/lib/types';
import { formatDate, getStatusBadge, getTypeBadge } from '@/lib/utils';
import { MapPin, Calendar, Clock, Tag, Sparkles, ChevronRight, Palette } from 'lucide-react';

interface ReportCardProps {
  report: Report;
  showMatchCTA?: boolean;
}

export function ReportCard({ report, showMatchCTA = true }: ReportCardProps) {
  const typeMeta = getTypeBadge(report.type);
  const statusMeta = getStatusBadge(report.status);

  return (
    <div className="bg-white rounded-xl border border-slate-200 card-shadow card-shadow-hover p-5 flex flex-col justify-between transition group">
      <div>
        {/* Badges Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${typeMeta.className}`}>
            {typeMeta.label}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusMeta.className}`}>
            {statusMeta.label}
          </span>
        </div>

        {/* Item Title & Category */}
        <div className="mb-2.5">
          <Link
            href={`/reports/${report.id}`}
            className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition line-clamp-1"
          >
            {report.item_name}
          </Link>
          <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-md inline-block mt-1">
            {report.category.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
          {report.description}
        </p>

        {/* Key Attributes */}
        <div className="space-y-1.5 text-xs text-slate-500 mb-4 border-t border-slate-100 pt-3">
          {report.location && (
            <div className="flex items-center gap-1.5 text-slate-600 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate">{report.location}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-slate-500">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatDate(report.event_date)}</span>
            </div>
            {report.time_period && report.time_period !== 'unknown' && (
              <div className="flex items-center gap-1 capitalize text-slate-400">
                <Clock className="w-3 h-3" />
                <span>{report.time_period}</span>
              </div>
            )}
          </div>

          {(report.color || report.brand) && (
            <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
              {report.color && (
                <span className="flex items-center gap-1 capitalize">
                  <Palette className="w-3 h-3 text-slate-400" />
                  {report.color}
                </span>
              )}
              {report.brand && (
                <span className="flex items-center gap-1 capitalize font-medium text-slate-600">
                  <Tag className="w-3 h-3 text-slate-400" />
                  {report.brand}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer / CTA */}
      {showMatchCTA && (
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <Link
            href={`/reports/${report.id}`}
            className="w-full inline-flex items-center justify-center space-x-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Find Potential Matches</span>
            <ChevronRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
