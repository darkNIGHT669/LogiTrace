'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';

interface DeltaIndicatorProps {
  value: number;
  isNegativeGood?: boolean;
  showPercent?: boolean;
}

export function DeltaIndicator({ value, isNegativeGood = false, showPercent = true }: DeltaIndicatorProps) {
  const isPositive = value >= 0;
  const isGood = isNegativeGood ? !isPositive : isPositive;

  const bgColor = isGood ? 'bg-emerald-500/20' : 'bg-red-500/20';
  const textColor = isGood ? 'text-emerald-400' : 'text-red-400';
  const IconComponent = isPositive ? ArrowUp : ArrowDown;

  return (
    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded ${bgColor}`}>
      <IconComponent className={`w-3 h-3 ${textColor}`} />
      <span className={`text-xs font-semibold ${textColor}`}>
        {isPositive ? '+' : ''}{value}
        {showPercent && '%'}
      </span>
    </div>
  );
}
