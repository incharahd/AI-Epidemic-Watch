import { AlertTriangle, Info, ShieldAlert, CheckCircle2 } from 'lucide-react';
import type { RiskLevel } from '../types.ts';

export function KpiCard({
  label,
  value,
  subtext,
  accent = 'cyan',
}: {
  label: string;
  value: string;
  subtext?: string;
  accent?: 'cyan' | 'teal' | 'blue' | 'amber' | 'rose';
}) {
  const subColor: Record<string, string> = {
    cyan: 'text-cyan-400',
    teal: 'text-teal-400',
    blue: 'text-sky-400',
    amber: 'text-amber-400',
    rose: 'text-rose-400',
  };

  return (
    <div className="glass-panel rounded-xl p-5 flex flex-col justify-between min-w-0">
      <p className="text-xs font-medium text-slate-400 tracking-wide truncate">{label}</p>
      <p className="mt-2 font-mono text-2xl sm:text-[26px] font-semibold text-slate-50 tabular-nums tracking-tight truncate">
        {value}
      </p>
      {subtext ? (
        <p className={`mt-1.5 text-xs truncate ${subColor[accent]}`}>{subtext}</p>
      ) : null}
    </div>
  );
}

export function RiskIndicator({ level }: { level: RiskLevel }) {
  if (level === 'High') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        High Risk
      </span>
    );
  }
  if (level === 'Moderate') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Moderate
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      Low Risk
    </span>
  );
}

export function SyntheticNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`glass-panel rounded-xl flex items-start gap-3 ${
        compact ? 'px-4 py-2.5' : 'px-5 py-3.5'
      } border-amber-500/25`}
    >
      <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
      <p className="text-xs leading-relaxed text-slate-300">
        <strong className="text-amber-300 font-semibold">Synthetic Academic Dataset:</strong>{' '}
        Simulated records across 30 countries, 15 diseases, and 365 days are used for development and testing.
        Flagged anomalies represent statistical investigation signals, not confirmed outbreaks or medical diagnoses.
      </p>
    </div>
  );
}

export function LoadingPanel({ label = 'Computing analytics...' }: { label?: string }) {
  return (
    <div className="glass-panel rounded-xl p-10 flex flex-col items-center justify-center gap-3 text-slate-400">
      <div className="w-6 h-6 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="glass-panel rounded-xl p-6 border-rose-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <p className="text-sm text-rose-200">{message}</p>
      </div>
      {onRetry ? (
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#091326',
  border: '1px solid rgba(56, 189, 248, 0.25)',
  borderRadius: '10px',
  color: '#e2e8f0',
  fontSize: '12px',
  fontFamily: 'JetBrains Mono, monospace',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
};
