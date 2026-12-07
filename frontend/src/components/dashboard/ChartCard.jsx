import React from 'react';
import { AlertCircle, RefreshCw, Inbox } from 'lucide-react';

export const ChartCard = ({
  title,
  subtitle,
  action,
  loading = false,
  error = '',
  onRetry,
  empty = false,
  emptyText = 'No data yet',
  className = '',
  children,
}) => {
  return (
    <section
      className={`bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#0F172A] tracking-tight">{title}</h2>
          {subtitle && (
            <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {loading ? (
        <div className="flex-1 min-h-[220px] flex flex-col justify-center gap-3 animate-pulse">
          <div className="h-4 w-1/3 bg-slate-100 rounded" />
          <div className="h-40 w-full bg-slate-100 rounded-lg" />
          <div className="h-3 w-1/2 bg-slate-100 rounded" />
        </div>
      ) : error ? (
        <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-center px-4 py-6 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <AlertCircle className="w-6 h-6 text-[#DC2626] mb-2" />
          <p className="text-xs font-medium text-[#0F172A] mb-1">Unable to load widget</p>
          <p className="text-xs text-[#64748B] mb-3 max-w-xs">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2563EB] bg-white border border-[#E2E8F0] hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : empty ? (
        <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-center px-4 py-6 rounded-lg bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
          <Inbox className="w-6 h-6 text-[#64748B] mb-2" />
          <p className="text-xs font-medium text-[#64748B]">{emptyText}</p>
        </div>
      ) : (
        <div className="flex-1 min-w-0">{children}</div>
      )}
    </section>
  );
};
