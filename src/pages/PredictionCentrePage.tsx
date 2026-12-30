import { useEffect, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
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
} from '../components/SharedUI.tsx';
import { CountryInput } from '../components/CountryInput.tsx';
import { formatCompact, formatNumber } from '../utils/format.ts';
import type { CountryMeta, DiseaseMeta, PredictionResponse } from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

export function PredictionCentrePage({ countries, diseases, onAddCountry }: Props) {
  const [country, setCountry] = useState('India');
  const [disease, setDisease] = useState('Dengue');
  const [horizon, setHorizon] = useState(14);
  const [nEstimators, setNEstimators] = useState(45);
  const [maxDepth, setMaxDepth] = useState(6);

  const [data, setData] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runForecast = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        country,
        disease,
        horizon: String(horizon),
        nEstimators: String(nEstimators),
        maxDepth: String(maxDepth),
      });
      const res = await fetch(`/api/predict?${qs.toString()}`);
      if (!res.ok) throw new Error('Random Forest prediction failed.');
      setData((await res.json()) as PredictionResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runForecast();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData =
    data?.series.map((s) => ({
      date: s.date,
      trainActual: s.phase === 'train' ? s.actual : null,
      testActual: s.phase === 'test' ? s.actual : null,
      testPred: s.phase === 'test' ? s.predicted : null,
      forecast: s.phase === 'forecast' ? s.predicted : null,
      bandRange:
        s.phase === 'forecast' && s.lowerBound !== null && s.upperBound !== null
          ? [s.lowerBound, s.upperBound]
          : null,
    })) ?? [];

  return (
    <div className="space-y-6 animate-view">
      {/* Controls */}
      <div className="glass-panel rounded-xl p-5 flex flex-wrap items-end gap-4">
        <CountryInput
          label="Country (type any name)"
          countries={countries}
          value={country}
          onChange={setCountry}
          onAddCountry={onAddCountry}
          className="flex-1"
        />

        <div className="flex flex-col gap-1 min-w-[150px] flex-1">
          <label className="text-xs text-slate-400">Disease</label>
          <select
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            {diseases.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[130px]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <label>Horizon</label>
            <span className="font-mono text-cyan-300 tabular-nums">{horizon}d</span>
          </div>
          <input
            type="range"
            min={7}
            max={30}
            step={1}
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
            className="accent-cyan-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[130px]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <label>Trees</label>
            <span className="font-mono text-cyan-300 tabular-nums">{nEstimators}</span>
          </div>
          <input
            type="range"
            min={20}
            max={90}
            step={5}
            value={nEstimators}
            onChange={(e) => setNEstimators(Number(e.target.value))}
            className="accent-cyan-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[120px]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <label>Max Depth</label>
            <span className="font-mono text-cyan-300 tabular-nums">{maxDepth}</span>
          </div>
          <input
            type="range"
            min={3}
            max={10}
            step={1}
            value={maxDepth}
            onChange={(e) => setMaxDepth(Number(e.target.value))}
            className="accent-cyan-400 cursor-pointer"
          />
        </div>

        <button
          onClick={runForecast}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Play className="w-3.5 h-3.5" />
          {loading ? 'Training...' : 'Train & Forecast'}
        </button>
      </div>

      {error ? <ErrorPanel message={error} onRetry={runForecast} /> : null}
      {loading && !data ? <LoadingPanel label="Training Random Forest Regressor on chronological split..." /> : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="MAE (Test Set)"
              value={data.metrics.mae.toFixed(2)}
              subtext="Mean absolute error (cases)"
              accent="cyan"
            />
            <KpiCard
              label="RMSE (Test Set)"
              value={data.metrics.rmse.toFixed(2)}
              subtext="Root mean squared error"
              accent="blue"
            />
            <KpiCard
              label="R² Score"
              value={data.metrics.r2.toFixed(3)}
              subtext={`Baseline mean ${data.metrics.baselineMean.toFixed(1)}`}
              accent={data.metrics.r2 >= 0.4 ? 'teal' : 'amber'}
            />
            <KpiCard
              label="Chronological Split"
              value={data.metrics.splitDate}
              subtext={`${data.metrics.trainSamples} train · ${data.metrics.testSamples} test`}
              accent="teal"
            />
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-100">
                Historical, Held-Out Test &amp; {data.params.horizon}-Day Forecast ({data.params.country} &middot; {data.params.disease})
              </h2>
              <p className="text-xs text-slate-400">
                Trained strictly on earlier dates (no random shuffling) to prevent time-series data leakage.
              </p>
            </div>
            <div className="h-[370px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={28} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={50} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <ReferenceLine
                    x={data.metrics.splitDate}
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    label={{ value: 'Train/Test Split', fill: '#94a3b8', fontSize: 10, position: 'top' }}
                  />
                  <Area
                    dataKey="bandRange"
                    name="Forecast Interval"
                    fill="rgba(245,158,11,0.18)"
                    stroke="none"
                  />
                  <Line
                    type="monotone"
                    dataKey="trainActual"
                    name="Train Actual"
                    stroke="#64748b"
                    strokeWidth={1.6}
                    dot={false}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="testActual"
                    name="Test Actual"
                    stroke="#38bdf8"
                    strokeWidth={2.2}
                    dot={false}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="testPred"
                    name="Test Predicted"
                    stroke="#14b8a6"
                    strokeWidth={2.2}
                    strokeDasharray="5 4"
                    dot={false}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    name="Future Forecast"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={{ r: 2.5, fill: '#f59e0b' }}
                    connectNulls={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Feature Importance</h3>
              <p className="text-xs text-slate-400 mb-4">Normalized MSE reduction across all decision trees</p>
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.featureImportance} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      tickFormatter={(v) => `${(Number(v) * 100).toFixed(0)}%`}
                    />
                    <YAxis
                      dataKey="label"
                      type="category"
                      tick={{ fill: '#cbd5e1', fontSize: 11 }}
                      width={120}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(v: unknown) => `${(Number(v) * 100).toFixed(2)}%`}
                    />
                    <Bar dataKey="importance" name="Importance" fill="#22d3ee" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 glass-panel rounded-xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-slate-700/40">
                <h3 className="text-base font-semibold text-slate-100">
                  Upcoming {data.params.horizon}-Day Forecast Values
                </h3>
                <p className="text-xs text-slate-400">Recursive multi-step tree ensemble estimates</p>
              </div>
              <div className="overflow-y-auto max-h-[290px]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#091326] sticky top-0 text-slate-400 border-b border-slate-700/50">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Forecast Date</th>
                      <th className="py-2.5 px-4 font-medium text-right">Predicted</th>
                      <th className="py-2.5 px-4 font-medium text-right">Lower Bound</th>
                      <th className="py-2.5 px-4 font-medium text-right">Upper Bound</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                    {data.series
                      .filter((s) => s.phase === 'forecast')
                      .map((row) => (
                        <tr key={row.date} className="hover:bg-slate-800/40">
                          <td className="py-2 px-4 text-slate-300">{row.date}</td>
                          <td className="py-2 px-4 text-right text-amber-300 font-semibold">
                            {formatNumber(row.predicted ?? 0)}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-400">
                            {formatNumber(row.lowerBound ?? 0)}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-400">
                            {formatNumber(row.upperBound ?? 0)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
