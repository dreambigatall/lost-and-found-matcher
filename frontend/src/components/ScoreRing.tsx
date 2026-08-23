import { getConfidenceBadgeColor } from '@/lib/utils';
import { ConfidenceLevel } from '@/lib/types';

interface ScoreRingProps {
  score: number;
  confidence: ConfidenceLevel;
  size?: number;
  strokeWidth?: number;
}

export function ScoreRing({ score, confidence, size = 64, strokeWidth = 6 }: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const offset = circumference - (clampedScore / 100) * circumference;
  const badgeColor = getConfidenceBadgeColor(confidence);

  return (
    <div className="relative inline-flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200"
          fill="transparent"
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={badgeColor.ring}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-extrabold text-slate-900 leading-none">
          {clampedScore}%
        </span>
        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
          Match
        </span>
      </div>
    </div>
  );
}
