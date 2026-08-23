import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ConfidenceLevel, ReportStatus, ReportType } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  try {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function getConfidenceBadgeColor(confidence: ConfidenceLevel): {
  bg: string;
  text: string;
  border: string;
  ring: string;
  label: string;
} {
  switch (confidence) {
    case 'strong':
      return {
        bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
        text: 'text-emerald-700 dark:text-emerald-400',
        border: 'border-emerald-200 dark:border-emerald-800',
        ring: '#10b981',
        label: 'Strong Match'
      };
    case 'possible':
      return {
        bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-200 dark:border-amber-800',
        ring: '#f59e0b',
        label: 'Possible Match'
      };
    case 'weak':
    default:
      return {
        bg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-200 dark:border-slate-700',
        ring: '#64748b',
        label: 'Weak Match'
      };
  }
}

export function getStatusBadge(status: ReportStatus): { label: string; className: string } {
  switch (status) {
    case 'open':
      return { label: 'Open', className: 'bg-blue-50 text-blue-700 border-blue-200' };
    case 'matched':
      return { label: 'Potential Match', className: 'bg-purple-50 text-purple-700 border-purple-200' };
    case 'resolved':
      return { label: 'Resolved / Returned', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'closed':
      return { label: 'Closed', className: 'bg-gray-100 text-gray-600 border-gray-200' };
  }
}

export function getTypeBadge(type: ReportType): { label: string; className: string } {
  return type === 'lost'
    ? { label: 'Lost Item', className: 'bg-rose-50 text-rose-700 border-rose-200' }
    : { label: 'Found Item', className: 'bg-teal-50 text-teal-700 border-teal-200' };
}
