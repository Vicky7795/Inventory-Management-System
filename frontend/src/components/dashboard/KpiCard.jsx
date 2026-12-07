import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const ICON_TONES = {
  blue: 'bg-[#EFF6FF] text-[#2563EB]',
  green: 'bg-emerald-50 text-[#16A34A]',
  amber: 'bg-amber-50 text-[#F59E0B]',
  red: 'bg-red-50 text-[#DC2626]',
};

export const KpiCard = ({
  label,
  value,
  icon: Icon,
  tone = 'blue',
  trend,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-24 bg-slate-200 rounded" />
          <div className="w-9 h-9 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-7 w-28 bg-slate-200 rounded mt-3" />
        <div className="h-3 w-32 bg-slate-100 rounded mt-3" />
      </div>
    );
  }

  const isUp = trend?.direction !== 'down';
  const trendColor = isUp ? 'text-[#16A34A]' : 'text-[#DC2626]';
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#64748B]">{label}</span>
        {Icon && (
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${ICON_TONES[tone] || ICON_TONES.blue}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-2xl font-bold tracking-tight text-[#0F172A]">{value}</p>
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span className={`inline-flex items-center gap-0.5 font-semibold ${trendColor}`}>
            <TrendIcon className="w-3.5 h-3.5" />
            {trend.change}
          </span>
          <span className="text-[#64748B]">{trend.label}</span>
        </div>
      )}
    </div>
  );
};
