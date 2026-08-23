import { ConfidenceLevel } from '@/lib/types';
import { getConfidenceBadgeColor } from '@/lib/utils';
import { CheckCircle2, HelpCircle, AlertCircle } from 'lucide-react';

interface ConfidenceBadgeProps {
  confidence: ConfidenceLevel;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ConfidenceBadge({ confidence, className = '', size = 'md' }: ConfidenceBadgeProps) {
  const meta = getConfidenceBadgeColor(confidence);

  const Icon = confidence === 'strong'
    ? CheckCircle2
    : confidence === 'possible'
    ? HelpCircle
    : AlertCircle;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5 font-semibold',
    lg: 'px-3.5 py-1.5 text-sm gap-2 font-bold'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${meta.bg} ${meta.border} ${sizeClasses[size]} ${className}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{meta.label}</span>
    </span>
  );
}
