import React from 'react';
import { Check, Layers } from 'lucide-react';

const HIGHLIGHTS = [
  'Real-time stock tracking',
  'AI demand forecasting',
  'Multi-warehouse support',
];

/**
 * Shared 50/50 split layout used by Login and Register pages.
 */
export const AuthSplitLayout = ({ children }) => {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#F8FAFC] text-[#0F172A]">
      {/* Left Brand Panel */}
      <div
        className="relative flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-white"
        style={{
          background: 'linear-gradient(155deg, #0F172A 0%, #1E3A8A 100%)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-xs">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">
            StockSense
          </span>
        </div>

        {/* Core Messaging */}
        <div className="my-10 lg:my-auto max-w-md space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
              Manage inventory. Predict demand.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Centralize stock control, purchase orders, and replenishment intelligence across every warehouse.
            </p>
          </div>

          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-100">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-blue-300" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Subtle Footer */}
        <p className="text-xs text-slate-400">
          StockSense ERP
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center px-6 py-10 sm:px-10 bg-white lg:bg-[#F8FAFC]">
        <div className="w-full max-w-[400px]">
          {children}
        </div>
      </div>
    </div>
  );
};
