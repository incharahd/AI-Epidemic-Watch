import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus } from 'lucide-react';
import { CHART_TOOLTIP_STYLE, ErrorPanel, LoadingPanel } from '../components/SharedUI.tsx';
import { formatCompact, formatNumber, formatPct } from '../utils/format.ts';
import type { ComparisonResponse, CountryMeta, DiseaseMeta } from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

const SERIES_COLORS = ['#22d3ee', '#14b8a6', '#f59e0b', '#f43f5e', '#3b82f6', '#a78bfa'];

export function CountryComparisonPage({ countries, diseases, onAddCountry }: Props) {
  const [selectedCountries, setSelectedCountries] = useState<string[]>([
    'India',
    'Brazil',
    'United States',
    'Nigeria',
  ]);
  const [customCountry, setCustomCountry] = useState('');
  const [addingBusy, setAddingBusy] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [selectedDisease, setSelectedDisease] = useState<string>('All');
  const [data, setData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = customCountry.trim();
    if (!raw) return;
    setAddingBusy(true);
    setAddError(null);
    try {
      const added = await onAddCountry(raw);
      if (added) {
        setSelectedCountries((prev) => {
          if (prev.includes(added.name)) return prev;
          if (prev.length >= 6) return [...prev.slice(1), added.name];
          return [...prev, added.name];
        });
        setCustomCountry('');
      }
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Unable to add country.');
    } finally {
      setAddingBusy(false);
    }
  };

  const toggleCountry = (name: string) => {
    setSelectedCountries((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((c) => c !== name) : prev;
      }
      if (prev.length >= 6) return prev;
      return [...prev, name];
    });
  };

  const fetchComparison = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        countries: selectedCountries.join(','),
        diseases: selectedDisease === 'All' ? '' : selectedDisease,
      });
      const res = await fetch(`/api/compare?${qs.toString()}`);
      if (!res.ok) throw new Error('Failed to load comparison data.');
      setData((await res.json()) as ComparisonResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchComparison();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountries, selectedDisease]);

  return (
    <div className="space-y-6 animate-view">
      {/* Multi-select controls */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Select or Enter Countries to Compare (up to 6)
            </h2>
            <p className="text-xs text-slate-400">
              Active: {selectedCountries.length} selected &middot; {selectedCountries.join(', ')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={handleAddCustom} className="flex items-center gap-1.5">
              <input
                type="text"
                value={customCountry}
                onChange={(e) => {
                  setCustomCountry(e.target.value);
                  setAddError(null);
                }}
                placeholder="Enter any country..."
                className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 w-[165px]"
              />
              <button
                type="submit"
                disabled={addingBusy || !customCountry.trim()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                {addingBusy ? 'Adding...' : 'Add'}
              </button>
            </form>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400">Disease Filter</label>
              <select
                value={selectedDisease}
                onChange={(e) => setSelectedDisease(e.target.value)}
                className="bg-[#091326] border border-slate-700/70 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="All">All 15 Diseases</option>
                {diseases.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        {addError ? <p className="text-xs text-rose-400">{addError}</p> : null}

        <div className="flex flex-wrap gap-1.5">
          {countries.map((c) => {
            const active = selectedCountries.includes(c.name);
            return (
              <button
                key={c.name}
                onClick={() => toggleCountry(c.name)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    : 'bg-[#091326] text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {error ? <ErrorPanel message={error} onRetry={fetchComparison} /> : null}
      {loading && !data ? <LoadingPanel label="Computing multi-country comparison..." /> : null}

      {data ? (
        <>
          {/* Summary Table */}
          <div className="glass-panel rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#091326] text-slate-400 border-b border-slate-700/50">
                  <tr>
                    <th className="py-3 px-4 font-medium">Country</th>
                    <th className="py-3 px-4 font-medium">Region</th>
                    <th className="py-3 px-4 font-medium text-right">Total Cases</th>
                    <th className="py-3 px-4 font-medium text-right">Avg Daily</th>
                    <th className="py-3 px-4 font-medium text-right">Deaths</th>
                    <th className="py-3 px-4 font-medium text-right">Growth %</th>
                    <th className="py-3 px-4 font-medium text-right">Signals</th>
                    <th className="py-3 px-4 font-medium">Leading Disease</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.summaries.map((s, idx) => (
                    <tr key={s.country} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-100 flex items-center gap-2 whitespace-nowrap">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                        />
                        {s.country}
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{s.region}</td>
                      <td className="py-3 px-4 font-mono text-right text-slate-100 tabular-nums">
                        {formatNumber(s.totalNewCases)}
                      </td>
                      <td className="py-3 px-4 font-mono text-right text-slate-300 tabular-nums">
                        {formatNumber(s.avgDailyCases)}
                      </td>
                      <td className="py-3 px-4 font-mono text-right text-slate-300 tabular-nums">
                        {formatNumber(s.deaths)}
                      </td>
                      <td className="py-3 px-4 font-mono text-right text-cyan-300 tabular-nums">
                        {formatPct(s.avgGrowthRate)}
                      </td>
                      <td className="py-3 px-4 font-mono text-right text-amber-300 tabular-nums">
                        {formatNumber(s.anomalyCount)}
                      </td>
                      <td className="py-3 px-4 text-teal-300 whitespace-nowrap">{s.topDisease}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Historical Daily Average Trends</h3>
              <p className="text-xs text-slate-400 mb-4">Weekly-averaged daily cases across selected countries</p>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.dailySeries}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={26} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={48} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    {data.countries.map((c, idx) => (
                      <Line
                        key={c}
                        type="monotone"
                        dataKey={c}
                        stroke={SERIES_COLORS[idx % SERIES_COLORS.length]}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-base font-semibold text-slate-100 mb-1">Growth Rate Comparison (%)</h3>
              <p className="text-xs text-slate-400 mb-4">Week-over-week rate of change across selected countries</p>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.growthSeries}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={26} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(v) => `${v}%`} width={48} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    {data.countries.map((c, idx) => (
                      <Line
                        key={c}
                        type="monotone"
                        dataKey={c}
                        stroke={SERIES_COLORS[idx % SERIES_COLORS.length]}
                        strokeWidth={1.8}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <h3 className="text-base font-semibold text-slate-100 mb-1">Disease Distribution by Country</h3>
            <p className="text-xs text-slate-400 mb-4">Total reported cases side by side across tracked diseases</p>
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.diseaseDistribution}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="disease"
                    tick={{ fill: '#cbd5e1', fontSize: 10 }}
                    angle={-25}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={formatCompact} width={50} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {data.countries.map((c, idx) => (
                    <Bar
                      key={c}
                      dataKey={c}
                      fill={SERIES_COLORS[idx % SERIES_COLORS.length]}
                      radius={[2, 2, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
