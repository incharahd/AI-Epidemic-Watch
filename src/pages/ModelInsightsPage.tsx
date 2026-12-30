import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHART_TOOLTIP_STYLE,
  ErrorPanel,
  KpiCard,
  LoadingPanel,
} from '../components/SharedUI.tsx';
import { CountryInput } from '../components/CountryInput.tsx';
import { formatNumber } from '../utils/format.ts';
import type {
  AnomalyDetectionResponse,
  CountryMeta,
  DiseaseMeta,
  PredictionResponse,
} from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

export function ModelInsightsPage({ countries, diseases, onAddCountry }: Props) {
  const [country, setCountry] = useState('India');
  const [disease, setDisease] = useState('Dengue');
  const [isoData, setIsoData] = useState<AnomalyDetectionResponse | null>(null);
  const [rfData, setRfData] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDiagnostics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [isoRes, rfRes] = await Promise.all([
        fetch(`/api/anomalies?country=${encodeURIComponent(country)}&disease=${encodeURIComponent(disease)}&contamination=0.05&nEstimators=90`),
        fetch(`/api/predict?country=${encodeURIComponent(country)}&disease=${encodeURIComponent(disease)}&horizon=14&nEstimators=50&maxDepth=6`),
      ]);
      if (!isoRes.ok || !rfRes.ok) throw new Error('Unable to evaluate machine-learning models.');
      setIsoData((await isoRes.json()) as AnomalyDetectionResponse);
      setRfData((await rfRes.json()) as PredictionResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDiagnostics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, disease]);

  return (
    <div className="space-y-6 animate-view">
      {/* Selector bar */}
      <div className="glass-panel rounded-xl p-4 flex flex-wrap items-center gap-4">
        <CountryInput
          label="Benchmark Country"
          countries={countries}
          value={country}
          onChange={setCountry}
          onAddCountry={onAddCountry}
          className="min-w-[195px]"
        />
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Benchmark Disease</label>
          <select
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            {diseases.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-slate-400 ml-auto">
          Dual-model live diagnostics &middot; Chronological split evaluation
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={loadDiagnostics} /> : null}
      {loading && (!isoData || !rfData) ? <LoadingPanel label="Computing evaluation diagnostics..." /> : null}

      {isoData && rfData ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Detected Anomalies"
              value={formatNumber(isoData.summary.totalAnomalies)}
              subtext={`${isoData.summary.highRisk} high-risk signals`}
              accent="rose"
            />
            <KpiCard
              label="Random Forest MAE"
              value={rfData.metrics.mae.toFixed(2)}
              subtext="Held-out test error"
              accent="cyan"
            />
            <KpiCard
              label="Random Forest RMSE"
              value={rfData.metrics.rmse.toFixed(2)}
              subtext="Penalizes large misses"
              accent="blue"
            />
            <KpiCard
              label="Random Forest R²"
              value={rfData.metrics.r2.toFixed(3)}
              subtext={`Mean target ${rfData.metrics.baselineMean.toFixed(1)}`}
              accent={rfData.metrics.r2 >= 0.4 ? 'teal' : 'amber'}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-xl p-5">
              <h2 className="text-base font-semibold text-slate-100 mb-1">
                Isolation Forest Score Distribution
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Observations above threshold {isoData.summary.thresholdScore.toFixed(3)} (crimson) are flagged
              </p>
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={isoData.scoreHistogram}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                    <XAxis dataKey="bucket" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} width={38} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Bar dataKey="count" name="Observations" radius={[3, 3, 0, 0]}>
                      {isoData.scoreHistogram.map((b) => (
                        <Cell key={b.bucket} fill={b.isAnomalyZone ? '#f43f5e' : '#38bdf8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <h2 className="text-base font-semibold text-slate-100 mb-1">
                Actual vs Predicted (Test Set)
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Evaluated on the final {rfData.metrics.testSamples} chronological days
              </p>
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="actual"
                      name="Actual"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      label={{ value: 'Actual Cases', position: 'insideBottom', offset: -4, fill: '#94a3b8', fontSize: 11 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="predicted"
                      name="Predicted"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      width={48}
                    />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter data={rfData.actualVsPredicted} fill="#22d3ee" fillOpacity={0.85} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">
                Feature Importance (Random Forest)
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Relative variance reduction contributed by each lagged and seasonal signal
              </p>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rfData.featureImportance} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      tickFormatter={(v) => `${(Number(v) * 100).toFixed(0)}%`}
                    />
                    <YAxis dataKey="label" type="category" tick={{ fill: '#cbd5e1', fontSize: 11 }} width={120} />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(v: unknown) => `${(Number(v) * 100).toFixed(2)}%`}
                    />
                    <Bar dataKey="importance" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">
                Forecast Residuals (Actual &minus; Predicted)
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Symmetric spread near zero indicates well-calibrated predictions
              </p>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rfData.actualVsPredicted}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} minTickGap={22} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} width={46} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <ReferenceLine y={0} stroke="#cbd5e1" strokeWidth={1} />
                    <Bar dataKey="residual" name="Residual Error">
                      {rfData.actualVsPredicted.map((r) => (
                        <Cell key={r.date} fill={r.residual >= 0 ? '#22d3ee' : '#f59e0b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Algorithmic Explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-xl p-6 space-y-2.5">
              <h3 className="text-base font-semibold text-slate-100">
                Isolation Forest — Unsupervised Anomaly Detection
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Isolation Forest builds an ensemble of random binary partitioning trees over engineered
                epidemiological indicators: z-score relative to the series mean, week-over-week growth rate,
                ratio to the 7-day rolling baseline, and case-fatality ratio. Because unusual case spikes occupy
                sparse regions of feature space, they require significantly fewer random splits to isolate.
              </p>
              <p className="text-xs text-slate-400 font-mono">
                s(x, n) = 2^(-E(h(x)) / c(n)) &middot; Python parity: sklearn.ensemble.IsolationForest
              </p>
            </div>

            <div className="glass-panel rounded-xl p-6 space-y-2.5">
              <h3 className="text-base font-semibold text-slate-100">
                Random Forest Regression — Time-Series Forecasting
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Random Forest averages an ensemble of bootstrapped regression trees trained on lag features
                (1, 7, and 14 days prior), rolling averages (7d and 14d), growth momentum, day-of-week, and
                cyclical sine/cosine seasonality encodings. Training occurs strictly on earlier dates and testing
                on later dates to prevent data leakage.
              </p>
              <p className="text-xs text-slate-400 font-mono">
                Split: chronological 80% train / 20% test &middot; Python parity: sklearn.ensemble.RandomForestRegressor
              </p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
