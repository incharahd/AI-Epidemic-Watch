import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Play } from 'lucide-react';
import {
  CHART_TOOLTIP_STYLE,
  ErrorPanel,
  KpiCard,
  LoadingPanel,
  RiskIndicator,
} from '../components/SharedUI.tsx';
import { CountryInput } from '../components/CountryInput.tsx';
import { formatCompact, formatNumber, formatPct } from '../utils/format.ts';
import type { AnomalyDetectionResponse, CountryMeta, DiseaseMeta } from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

export function OutbreakDetectionPage({ countries, diseases, onAddCountry }: Props) {
  const [country, setCountry] = useState('India');
  const [disease, setDisease] = useState('Dengue');
  const [contamination, setContamination] = useState(0.05);
  const [nEstimators, setNEstimators] = useState(80);

  const [data, setData] = useState<AnomalyDetectionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runModel = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        country,
        disease,
        contamination: String(contamination),
        nEstimators: String(nEstimators),
      });
      const res = await fetch(`/api/anomalies?${qs.toString()}`);
      if (!res.ok) throw new Error('Isolation Forest evaluation failed.');
      setData((await res.json()) as AnomalyDetectionResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runModel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartSeries =
    data?.timeSeries.map((pt) => ({
      ...pt,
      anomalyMarker: pt.isAnomaly ? pt.newCases : null,
    })) ?? [];

  return (
    <div className="space-y-6 animate-view">
      {/* Controls */}
      <div className="glass-panel rounded-xl p-5 flex flex-wrap items-end gap-4">
        <CountryInput
          label="Country Scope (type any)"
          countries={countries}
          value={country}
          onChange={setCountry}
          onAddCountry={onAddCountry}
          allowAll
          className="flex-1"
        />

        <div className="flex flex-col gap-1 min-w-[155px] flex-1">
          <label className="text-xs text-slate-400">Disease Scope</label>
          <select
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="All">All 15 Diseases</option>
            {diseases.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[170px]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <label>Contamination</label>
            <span className="font-mono text-cyan-300 tabular-nums">{(contamination * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0.02}
            max={0.2}
            step={0.01}
            value={contamination}
            onChange={(e) => setContamination(Number(e.target.value))}
            className="accent-cyan-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[160px]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <label>Isolation Trees</label>
            <span className="font-mono text-cyan-300 tabular-nums">{nEstimators}</span>
          </div>
          <input
            type="range"
            min={30}
            max={160}
            step={10}
            value={nEstimators}
            onChange={(e) => setNEstimators(Number(e.target.value))}
            className="accent-cyan-400 cursor-pointer"
          />
        </div>

        <button
          onClick={runModel}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Play className="w-3.5 h-3.5" />
          {loading ? 'Running...' : 'Run Isolation Forest'}
        </button>
      </div>

      <p className="text-xs text-slate-400 px-1">
        Anomalies detected by Isolation Forest are <strong className="text-slate-200 font-medium">statistical signals for investigation</strong>, not confirmed outbreaks.
        Features evaluated: standardized z-score, week-over-week growth rate, ratio to 7-day rolling average, and mortality ratio.
      </p>

      {error ? <ErrorPanel message={error} onRetry={runModel} /> : null}
      {loading && !data ? <LoadingPanel label="Training Isolation Forest trees and scoring observations..." /> : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Observations Evaluated"
              value={formatNumber(data.summary.samplesEvaluated)}
              subtext={`${data.params.nEstimators} isolation trees`}
              accent="cyan"
            />
            <KpiCard
              label="Anomaly Signals Flagged"
              value={formatNumber(data.summary.totalAnomalies)}
              subtext={`Threshold score ≥ ${data.summary.thresholdScore.toFixed(3)}`}
              accent="amber"
            />
            <KpiCard
              label="High-Risk Signals"
              value={formatNumber(data.summary.highRisk)}
              subtext="Immediate review priority"
              accent="rose"
            />
            <KpiCard
              label="Mean Isolation Score"
              value={data.summary.meanScore.toFixed(3)}
              subtext="Normalized [0, 1] path scale"
              accent="teal"
            />
          </div>

          {/* Time Series & Histogram */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 glass-panel rounded-xl p-5">
              <h2 className="text-base font-semibold text-slate-100 mb-1">
                Detected Anomaly Signals ({data.params.country} &middot; {data.params.disease})
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Crimson markers indicate observations isolated early relative to baseline trends.
              </p>
              <div className="h-[330px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartSeries}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={30} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={50} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line
                      type="monotone"
                      dataKey="newCases"
                      name="Reported Cases"
                      stroke="#38bdf8"
                      strokeWidth={1.6}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="rollingAvg7d"
                      name="7-Day Rolling Baseline"
                      stroke="#14b8a6"
                      strokeDasharray="5 4"
                      strokeWidth={1.8}
                      dot={false}
                    />
                    <Scatter
                      dataKey="anomalyMarker"
                      name="Investigation Signal"
                      fill="#f43f5e"
                      line={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Score Distribution</h3>
              <p className="text-xs text-slate-400 mb-4">
                Scores above {data.summary.thresholdScore.toFixed(3)} enter the anomaly tail
              </p>
              <div className="h-[330px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.scoreHistogram}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                    <XAxis dataKey="bucket" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} width={36} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Bar dataKey="count" name="Observations" radius={[3, 3, 0, 0]}>
                      {data.scoreHistogram.map((b) => (
                        <Cell key={b.bucket} fill={b.isAnomalyZone ? '#f43f5e' : '#22d3ee'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Flagged Anomalies Table */}
          <div className="glass-panel rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700/40 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-100">
                Flagged Observations &amp; Explanations
              </h3>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                Showing top {data.anomalies.length} signals sorted by score
              </span>
            </div>
            <div className="overflow-x-auto max-h-[440px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#091326]/95 sticky top-0 text-slate-400 border-b border-slate-700/50">
                  <tr>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Country</th>
                    <th className="py-3 px-4 font-medium">Disease</th>
                    <th className="py-3 px-4 font-medium text-right">Cases</th>
                    <th className="py-3 px-4 font-medium text-right">Growth</th>
                    <th className="py-3 px-4 font-medium text-right">Score</th>
                    <th className="py-3 px-4 font-medium">Signal Tier</th>
                    <th className="py-3 px-4 font-medium min-w-[260px]">Why Flagged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.anomalies.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No upward anomaly signals crossed the current threshold. Try increasing contamination.
                      </td>
                    </tr>
                  ) : (
                    data.anomalies.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-4 font-mono text-slate-300 whitespace-nowrap">{row.date}</td>
                        <td className="py-2.5 px-4 text-slate-100 whitespace-nowrap">{row.country}</td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">{row.disease}</td>
                        <td className="py-2.5 px-4 font-mono text-right text-slate-100 tabular-nums whitespace-nowrap">
                          {formatNumber(row.newCases)}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-right text-cyan-300 tabular-nums whitespace-nowrap">
                          {formatPct(row.growthRate)}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-right text-slate-100 tabular-nums whitespace-nowrap">
                          {row.anomalyScore.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <RiskIndicator level={row.riskLevel} />
                        </td>
                        <td className="py-2.5 px-4 text-slate-400 leading-relaxed">{row.explanation}</td>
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
