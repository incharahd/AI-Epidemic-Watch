import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  ErrorPanel,
  KpiCard,
  LoadingPanel,
  RiskIndicator,
} from '../components/SharedUI.tsx';
import { downloadCsvContent, formatNumber, formatPct } from '../utils/format.ts';
import type { AnomalyDetectionResponse, RiskLevel } from '../types.ts';

export function EarlyWarningPage() {
  const [data, setData] = useState<AnomalyDetectionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');

  const fetchSignals = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/anomalies?country=All&disease=All&contamination=0.06&nEstimators=70');
      if (!res.ok) throw new Error('Unable to generate early-warning signals.');
      setData((await res.json()) as AnomalyDetectionResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSignals();
  }, []);

  const filteredSignals = useMemo(() => {
    if (!data) return [];
    if (riskFilter === 'All') return data.anomalies;
    return data.anomalies.filter((a) => a.riskLevel === riskFilter);
  }, [data, riskFilter]);

  const handleExport = () => {
    const header =
      'Date,Country,Region,Disease,Reported_Cases,Growth_Pct,Anomaly_Score,Risk_Level,Priority,Explanation';
    const lines = filteredSignals.map((s) =>
      [
        s.date,
        s.country,
        s.region,
        s.disease,
        s.newCases,
        s.growthRate,
        s.anomalyScore,
        s.riskLevel,
        s.recommendedPriority,
        `"${s.explanation.replace(/"/g, '""')}"`,
      ].join(',')
    );
    downloadCsvContent([header, ...lines].join('\n'), 'early_warning_signals.csv');
  };

  return (
    <div className="space-y-6 animate-view">
      {/* Transparent rules card */}
      <div className="glass-panel rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <RiskIndicator level="High" />
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Isolation score &ge; 0.72, or z-score &ge; 3.0&sigma; combined with growth &ge; +45%.
            Recommended action: <strong className="text-slate-100">Immediate Review</strong>.
          </p>
        </div>
        <div>
          <RiskIndicator level="Moderate" />
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Growth rate &ge; +35% with ratio &ge; 1.45&times; rolling baseline, or elevated mortality ratio.
            Recommended action: <strong className="text-slate-100">Elevated Watch</strong>.
          </p>
        </div>
        <div>
          <RiskIndicator level="Low" />
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Isolated outlier below moderate thresholds. Recommended action:{' '}
            <strong className="text-slate-100">Routine Monitoring / Audit Log</strong>.
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-400 px-1">
        Risk tiers use transparent statistical rules over synthetic data and are <strong className="text-slate-200 font-medium">not medically validated outbreak predictions</strong>.
      </p>

      {error ? <ErrorPanel message={error} onRetry={fetchSignals} /> : null}
      {loading && !data ? <LoadingPanel label="Scanning global surveillance matrix for early-warning signals..." /> : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Active Signals" value={formatNumber(data.summary.totalAnomalies)} accent="cyan" />
            <KpiCard label="High-Risk Signals" value={formatNumber(data.summary.highRisk)} accent="rose" />
            <KpiCard label="Moderate-Risk Signals" value={formatNumber(data.summary.moderateRisk)} accent="amber" />
            <KpiCard label="Low-Risk Signals" value={formatNumber(data.summary.lowRisk)} accent="teal" />
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#091326] rounded-lg border border-slate-700/60">
                {(['All', 'High', 'Moderate', 'Low'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setRiskFilter(tier)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      riskFilter === tier
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tier === 'All' ? 'All Signals' : `${tier} Risk`}
                  </button>
                ))}
              </div>
              <button
                onClick={handleExport}
                disabled={filteredSignals.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700/80 text-slate-100 border border-slate-600/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                Export Alerts CSV
              </button>
            </div>

            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#091326] sticky top-0 text-slate-400 border-b border-slate-700/50">
                  <tr>
                    <th className="py-3 px-4 font-medium">Risk Tier</th>
                    <th className="py-3 px-4 font-medium">Country</th>
                    <th className="py-3 px-4 font-medium">Disease</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium text-right">Cases</th>
                    <th className="py-3 px-4 font-medium text-right">Growth %</th>
                    <th className="py-3 px-4 font-medium text-right">Score</th>
                    <th className="py-3 px-4 font-medium">Investigation Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredSignals.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No signals in this risk tier.
                      </td>
                    </tr>
                  ) : (
                    filteredSignals.map((sig) => (
                      <tr key={sig.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <RiskIndicator level={sig.riskLevel} />
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-100 whitespace-nowrap">{sig.country}</td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">{sig.disease}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-400 whitespace-nowrap">{sig.date}</td>
                        <td className="py-2.5 px-4 font-mono text-right text-slate-100 tabular-nums whitespace-nowrap">
                          {formatNumber(sig.newCases)}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-right text-cyan-300 tabular-nums whitespace-nowrap">
                          {formatPct(sig.growthRate)}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-right text-slate-200 tabular-nums whitespace-nowrap">
                          {sig.anomalyScore.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                          {sig.recommendedPriority}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
