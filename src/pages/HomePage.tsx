import {
  Activity,
  ArrowRight,
  BrainCircuit,
  Download,
  Globe2,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { KpiCard, SyntheticNotice } from '../components/SharedUI.tsx';
import { formatCompact, formatNumber } from '../utils/format.ts';
import type { DashboardSummary, PageId } from '../types.ts';

interface HomePageProps {
  summary: DashboardSummary | null;
  onNavigate: (page: PageId) => void;
  onDownloadZip: () => void;
  zipBusy: boolean;
}

export function HomePage({ summary, onNavigate, onDownloadZip, zipBusy }: HomePageProps) {
  const k = summary?.kpis;

  const modules: Array<{
    page: PageId;
    title: string;
    desc: string;
    icon: typeof Activity;
  }> = [
    {
      page: 'dashboard',
      title: 'Global Dashboard',
      desc: 'Filter daily and weekly trends across 30 countries, 15 diseases, and 8 regions with rolling averages.',
      icon: Activity,
    },
    {
      page: 'detection',
      title: 'AI Outbreak Detection',
      desc: 'Run Isolation Forest anomaly scoring to flag unusual surges with transparent z-score explanations.',
      icon: BrainCircuit,
    },
    {
      page: 'prediction',
      title: 'Disease Prediction Centre',
      desc: 'Train Random Forest Regression with chronological 80/20 splits to forecast 7–30 days ahead.',
      icon: TrendingUp,
    },
    {
      page: 'map',
      title: 'Global Outbreak Map',
      desc: 'Zoom, hover, and click all 30 monitored countries colored by rule-based investigation risk tier.',
      icon: Globe2,
    },
    {
      page: 'warnings',
      title: 'Early Warning Centre',
      desc: 'Prioritize Low, Moderate, and High risk investigation signals using transparent, auditable rules.',
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="space-y-8 animate-view">
      {/* Hero section */}
      <section className="glass-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center gap-6">
          <p className="text-xs font-medium text-cyan-400 tracking-wide">
            Epidemiological Intelligence Platform &middot; Isolation Forest &middot; Random Forest
          </p>
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-50 leading-[1.08]">
              AI-EPIDEMIC WATCH
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Global Epidemiological &amp; Public Health Outbreak Monitor. Explore 164,250 synthetic daily
              disease records, detect statistical anomaly signals, forecast short-term case counts, and
              download the complete Python &amp; Streamlit GitHub-ready source package.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Global Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onDownloadZip}
              disabled={zipBusy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-100 border border-slate-600/50 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              {zipBusy ? 'Packaging ZIP...' : 'Download Python ZIP'}
            </button>
          </div>
          <p className="text-xs text-slate-400">
            {k ? k.totalCountries : 30} monitored countries (add any custom country) &middot; 15 infectious diseases &middot; 365 daily intervals (2025)
          </p>
        </div>

        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#060D1A]">
          <img
            src="/src/assets/images/hero_epidemic_globe_1798640014199.jpg"
            alt="Global epidemiological monitoring network globe"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#091326]/90 via-[#091326]/20 to-transparent pointer-events-none hidden lg:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091326]/80 via-transparent to-transparent pointer-events-none lg:hidden" />
        </div>
      </section>

      <SyntheticNotice compact />

      {/* Snapshot KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Countries Monitored"
          value={k ? String(k.totalCountries) : '30'}
          subtext="8 global regions"
          accent="cyan"
        />
        <KpiCard
          label="Diseases Tracked"
          value={k ? String(k.totalDiseases) : '15'}
          subtext="365 daily records each"
          accent="teal"
        />
        <KpiCard
          label="Total Reported Cases"
          value={k ? formatCompact(k.totalReportedCases) : '—'}
          subtext={k ? `${formatNumber(k.recordCount)} synthetic rows` : 'Loading dataset'}
          accent="blue"
        />
        <KpiCard
          label="Active Anomaly Signals"
          value={k ? formatNumber(k.activeAnomalySignals) : '—'}
          subtext={k ? `${formatNumber(k.highRiskSignals)} high-risk signals` : 'Screening'}
          accent="rose"
        />
      </section>

      {/* Core Modules */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-50">Platform Modules</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Every module executes directly on the live dataset and machine-learning engine.
            </p>
          </div>
          <button
            onClick={() => onNavigate('about')}
            className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Documentation &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.page}
                onClick={() => onNavigate(mod.page)}
                className="glass-panel-interactive rounded-xl p-6 text-left flex flex-col gap-3 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400">{mod.desc}</p>
                </div>
                <span className="mt-auto pt-1 text-xs font-medium text-cyan-400/90 inline-flex items-center gap-1">
                  Open module
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
          <button
            onClick={() => onNavigate('about')}
            className="glass-panel-interactive rounded-xl p-6 text-left flex flex-col gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-lg bg-teal-500/10 border border-teal-400/20 flex items-center justify-center text-teal-400">
              <Download className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-slate-100 group-hover:text-teal-300 transition-colors">
                GitHub Source &amp; Docs
              </h3>
              <p className="text-xs leading-relaxed text-slate-400">
                Inspect the Streamlit, Scikit-learn, and GitHub Actions repository, copy PowerShell commands, and export the ZIP.
              </p>
            </div>
            <span className="mt-auto pt-1 text-xs font-medium text-teal-400/90 inline-flex items-center gap-1">
              Open repository guide
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
