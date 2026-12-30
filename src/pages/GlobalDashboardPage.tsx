import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import {
  CHART_TOOLTIP_STYLE,
  ErrorPanel,
  KpiCard,
  LoadingPanel,
} from '../components/SharedUI.tsx';
import { CountryInput } from '../components/CountryInput.tsx';
import { formatCompact, formatNumber, formatPct } from '../utils/format.ts';
import type { CountryMeta, DashboardSummary, DiseaseMeta } from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  regions: string[];
  dateBounds: { start: string; end: string };
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

const REGION_COLORS = [
  '#22d3ee',
  '#14b8a6',
  '#3b82f6',
  '#0ea5e9',
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#94a3b8',
];

export function GlobalDashboardPage({ countries, diseases, regions, dateBounds, onAddCountry }: Props) {
  const [region, setRegion] = useState('All');
  const [country, setCountry] = useState('All');
  const [disease, setDisease] = useState('All');
  const [startDate, setStartDate] = useState(dateBounds.start);
  const [endDate, setEndDate] = useState(dateBounds.end);
  const [granularity, setGranularity] = useState<'daily' | 'weekly'>('daily');

  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ region, country, disease, startDate, endDate });
      const res = await fetch(`/api/dashboard?${qs.toString()}`);
      if (!res.ok) throw new Error('Unable to load dashboard metrics.');
      const json = (await res.json()) as DashboardSummary;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, country, disease, startDate, endDate]);

  const filteredCountries =
    region === 'All' ? countries : countries.filter((c) => c.region === region);

  const handleReset = () => {
    setRegion('All');
    setCountry('All');
    setDisease('All');
    setStartDate(dateBounds.start);
    setEndDate(dateBounds.end);
  };

  return (
    <div className="space-y-6 animate-view">
      {/* Filter Toolbar */}
      <div className="glass-panel rounded-xl p-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1 min-w-[160px] flex-1">
          <label className="text-xs text-slate-400">Region</label>
          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setCountry('All');
            }}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="All">All Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <CountryInput
          label="Country (type any name)"
          countries={filteredCountries}
          value={country}
          onChange={setCountry}
          onAddCountry={onAddCountry}
          allowAll
          className="flex-1"
        />

        <div className="flex flex-col gap-1 min-w-[160px] flex-1">
          <label className="text-xs text-slate-400">Disease</label>
          <select
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="All">All Diseases</option>
            {diseases.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[140px]">
          <label className="text-xs text-slate-400">Start Date</label>
          <input
            type="date"
            value={startDate}
            min={dateBounds.start}
            max={endDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[140px]">
          <label className="text-xs text-slate-400">End Date</label>
          <input
            type="date"
            value={endDate}
            min={startDate}
            max={dateBounds.end}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-400"
          />
        </div>

        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 bg-slate-800/70 hover:bg-slate-700/70 border border-slate-700/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {error ? <ErrorPanel message={error} onRetry={fetchSummary} /> : null}
      {loading && !data ? <LoadingPanel label="Aggregating global epidemiological metrics..." /> : null}

      {data ? (
        <>
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <KpiCard label="Countries Monitored" value={formatNumber(data.kpis.totalCountries)} accent="cyan" />
            <KpiCard label="Diseases Monitored" value={formatNumber(data.kpis.totalDiseases)} accent="teal" />
            <KpiCard
              label="Total Reported Cases"
              value={formatCompact(data.kpis.totalReportedCases)}
              subtext={`${formatNumber(data.kpis.totalDeaths)} deaths`}
              accent="blue"
            />
            <KpiCard
              label="Active Anomaly Signals"
              value={formatNumber(data.kpis.activeAnomalySignals)}
              subtext="Flagged for review"
              accent="amber"
            />
            <KpiCard
              label="High-Risk Signals"
              value={formatNumber(data.kpis.highRiskSignals)}
              subtext="Immediate attention"
              accent="rose"
            />
            <KpiCard
              label="Average Daily Cases"
              value={formatCompact(data.kpis.averageDailyCases)}
              subtext={`${formatNumber(data.kpis.recordCount)} rows`}
              accent="teal"
            />
          </div>

          {/* Primary Trend Chart with Daily/Weekly Toggle */}
          <div className="glass-panel rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Global Disease Trends &amp; 7-Day Rolling Average
                </h2>
                <p className="text-xs text-slate-400">
                  {data.dateRange.start} to {data.dateRange.end} &middot; Synthetic aggregated incidence
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#091326] rounded-lg border border-slate-700/60">
                <button
                  onClick={() => setGranularity('daily')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    granularity === 'daily'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setGranularity('weekly')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    granularity === 'weekly'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {granularity === 'daily' ? (
                  <ComposedChart data={data.dailyTrend}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={32} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={52} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#cbd5e1' }} />
                    <Bar dataKey="newCases" name="New Cases" fill="rgba(59,130,246,0.38)" radius={[2, 2, 0, 0]} />
                    <Line
                      type="monotone"
                      dataKey="rollingAvg7d"
                      name="7-Day Rolling Avg"
                      stroke="#22d3ee"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </ComposedChart>
                ) : (
                  <BarChart data={data.weeklyTrend}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={20} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={52} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#cbd5e1' }} />
                    <Bar dataKey="newCases" name="Weekly Cases" fill="#22d3ee" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="recoveries" name="Recoveries" fill="rgba(20,184,166,0.55)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Disease & Regional Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Disease-wise Comparison</h3>
              <p className="text-xs text-slate-400 mb-4">Cumulative reported cases across filtered scope</p>
              <div className="h-[340px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.byDisease.slice(0, 12)} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} />
                    <YAxis
                      dataKey="disease"
                      type="category"
                      tick={{ fill: '#cbd5e1', fontSize: 11 }}
                      width={96}
                    />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Bar dataKey="newCases" name="Reported Cases" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 glass-panel rounded-xl p-5 flex flex-col">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Regional Distribution</h3>
              <p className="text-xs text-slate-400 mb-4">Share of reported synthetic cases by region</p>
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.byRegion}
                      dataKey="newCases"
                      nameKey="region"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={90}
                      paddingAngle={2}
                      stroke="rgba(6,13,26,0.9)"
                    >
                      {data.byRegion.map((entry, idx) => (
                        <Cell key={entry.region} fill={REGION_COLORS[idx % REGION_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(val: unknown) => formatNumber(Number(val))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2 text-xs">
                {data.byRegion.map((reg, idx) => (
                  <div key={reg.region} className="flex items-center justify-between gap-2 min-w-0">
                    <span className="truncate text-slate-300 flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: REGION_COLORS[idx % REGION_COLORS.length] }}
                      />
                      {reg.region}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      {formatCompact(reg.newCases)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Country Comparison & Growth Rate */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Country-wise Case Volume</h3>
              <p className="text-xs text-slate-400 mb-4">Top 12 countries in selected filter</p>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.byCountry.slice(0, 12)}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="isoCode" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={48} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Bar dataKey="newCases" name="Total Cases" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Growth-Rate Analysis (%)</h3>
              <p className="text-xs text-slate-400 mb-4">Mean week-over-week percentage change across selected scope</p>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.dailyTrend}>
                    <defs>
                      <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={32} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(v) => `${v}%`} width={48} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: unknown) => formatPct(Number(v))} />
                    <Area
                      type="monotone"
                      dataKey="growthRate"
                      name="Avg Growth %"
                      stroke="#14b8a6"
                      strokeWidth={2}
                      fill="url(#growthGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
