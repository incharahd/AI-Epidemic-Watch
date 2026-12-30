import { useEffect, useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { CountryInput } from '../components/CountryInput.tsx';
import { ErrorPanel, LoadingPanel, RiskIndicator } from '../components/SharedUI.tsx';
import { formatCompact, formatNumber, formatPct } from '../utils/format.ts';
import type { CountryMeta, DashboardSummary, DiseaseMeta, RiskLevel } from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

const RISK_FILL: Record<RiskLevel, string> = {
  High: '#f43f5e',
  Moderate: '#f59e0b',
  Low: '#14b8a6',
};

const RISK_CHOROPLETH: Record<RiskLevel, string> = {
  High: 'rgba(244, 63, 94, 0.34)',
  Moderate: 'rgba(245, 158, 11, 0.28)',
  Low: 'rgba(20, 184, 166, 0.26)',
};

export function GlobalMapPage({ countries, diseases, onAddCountry }: Props) {
  const [disease, setDisease] = useState('All');
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string>('India');
  const [hovered, setHovered] = useState<{
    country: string;
    cases: number;
    anomalies: number;
    riskLevel: RiskLevel;
    topDisease: string;
    x: number;
    y: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard?disease=${encodeURIComponent(disease)}`);
      if (!res.ok) throw new Error('Unable to load world map surveillance metrics.');
      const json = (await res.json()) as DashboardSummary;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disease, countries.length]);

  const width = 920;
  const height = 470;

  const { features, pathGen, projection } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries);
    const proj = geoNaturalEarth1().fitExtent(
      [
        [16, 16],
        [width - 16, height - 16],
      ],
      geo
    );
    return { features: geo.features, pathGen: geoPath(proj), projection: proj };
  }, []);

  const byIso = useMemo(() => {
    const map = new Map<string, DashboardSummary['byCountry'][number]>();
    data?.byCountry.forEach((c) => map.set(c.isoNum, c));
    return map;
  }, [data]);

  const selected = useMemo(
    () => data?.byCountry.find((c) => c.country === selectedName) ?? data?.byCountry[0] ?? null,
    [data, selectedName]
  );

  const maxCases = useMemo(
    () => Math.max(1, ...(data?.byCountry.map((c) => c.newCases) ?? [1])),
    [data]
  );

  return (
    <div className="space-y-6 animate-view">
      {/* Toolbar */}
      <div className="glass-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <CountryInput
            countries={countries}
            value={selectedName}
            onChange={(name) => setSelectedName(name)}
            onAddCountry={async (name) => {
              const added = await onAddCountry(name);
              if (added) {
                setSelectedName(added.name);
              }
              return added;
            }}
            placeholder="Find or add country..."
            className="min-w-[190px]"
          />
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Disease Layer</label>
            <select
              value={disease}
              onChange={(e) => setDisease(e.target.value)}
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
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
              Low Risk
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Moderate
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              High Risk
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.35).toFixed(2))))}
            aria-label="Zoom in"
            className="p-2 rounded-lg bg-[#091326] border border-slate-700/60 text-slate-200 hover:border-cyan-400 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
            aria-label="Zoom out"
            className="p-2 rounded-lg bg-[#091326] border border-slate-700/60 text-slate-200 hover:border-cyan-400 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            aria-label="Reset zoom"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#091326] border border-slate-700/60 text-xs text-slate-200 hover:border-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset View
          </button>
        </div>
      </div>

      {error ? <ErrorPanel message={error} onRetry={loadData} /> : null}
      {loading && !data ? <LoadingPanel label="Rendering global outbreak map..." /> : null}

      {data ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          {/* Interactive World Map */}
          <div
            className="xl:col-span-8 glass-panel rounded-xl overflow-hidden relative select-none"
            onMouseMove={(e) => {
              if (dragging) {
                setPan({
                  x: dragging.origX + (e.clientX - dragging.startX),
                  y: dragging.origY + (e.clientY - dragging.startY),
                });
              }
            }}
            onMouseUp={() => setDragging(null)}
            onMouseLeave={() => {
              setDragging(null);
              setHovered(null);
            }}
          >
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-full min-h-[380px] bg-[#060D1A] cursor-grab active:cursor-grabbing"
              onMouseDown={(e) =>
                setDragging({ startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y })
              }
            >
              <g transform={`translate(${width / 2 + pan.x}, ${height / 2 + pan.y}) scale(${zoom}) translate(${-width / 2}, ${-height / 2})`}>
                {features.map((f, idx) => {
                  const idStr = String(f.id ?? '').padStart(3, '0');
                  const match = byIso.get(idStr);
                  const isSel = match?.country === selected?.country;
                  const fill = match ? RISK_CHOROPLETH[match.riskLevel] : '#0e1f3a';
                  const stroke = isSel
                    ? '#22d3ee'
                    : match
                    ? 'rgba(56, 189, 248, 0.45)'
                    : 'rgba(148, 163, 184, 0.16)';
                  return (
                    <path
                      key={String(f.id ?? idx)}
                      d={pathGen(f) || ''}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSel ? 1.5 / zoom : 0.6 / zoom}
                      className={match ? 'cursor-pointer transition-colors' : ''}
                      onClick={(e) => {
                        if (match) {
                          e.stopPropagation();
                          setSelectedName(match.country);
                        }
                      }}
                      onMouseMove={(e) => {
                        if (!match) {
                          setHovered(null);
                          return;
                        }
                        const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                        if (!rect) return;
                        setHovered({
                          country: match.country,
                          cases: match.newCases,
                          anomalies: match.anomalyCount,
                          riskLevel: match.riskLevel,
                          topDisease: match.topDisease,
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }}
                    />
                  );
                })}

                {/* Proportional risk markers for all 30 monitored countries */}
                {data.byCountry.map((c) => {
                  const pt = projection([c.lon, c.lat]);
                  if (!pt) return null;
                  const r = (4 + 10 * Math.sqrt(c.newCases / maxCases)) / Math.sqrt(zoom);
                  const isSel = c.country === selected?.country;
                  return (
                    <g
                      key={c.country}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedName(c.country);
                      }}
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                        if (!rect) return;
                        setHovered({
                          country: c.country,
                          cases: c.newCases,
                          anomalies: c.anomalyCount,
                          riskLevel: c.riskLevel,
                          topDisease: c.topDisease,
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }}
                    >
                      <circle
                        r={r}
                        fill={RISK_FILL[c.riskLevel]}
                        fillOpacity={0.72}
                        stroke={isSel ? '#f8fafc' : 'rgba(6,13,26,0.9)'}
                        strokeWidth={isSel ? 2 / zoom : 1 / zoom}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {hovered ? (
              <div
                className="pointer-events-none absolute z-20 rounded-lg bg-[#091326]/95 border border-cyan-400/30 px-3 py-2 text-xs shadow-xl"
                style={{
                  left: Math.min(hovered.x + 14, 580),
                  top: Math.max(12, hovered.y - 12),
                }}
              >
                <p className="font-semibold text-slate-100">{hovered.country}</p>
                <p className="text-slate-400 mt-0.5">
                  Top: <span className="text-slate-200">{hovered.topDisease}</span>
                </p>
                <p className="font-mono text-cyan-300 tabular-nums mt-0.5">
                  {formatNumber(hovered.cases)} cases &middot; {hovered.anomalies} signals
                </p>
                <div className="mt-1">
                  <RiskIndicator level={hovered.riskLevel} />
                </div>
              </div>
            ) : null}
          </div>

          {/* Country Details Panel */}
          <div className="xl:col-span-4 glass-panel rounded-xl p-5 flex flex-col gap-5">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">{selected.region}</p>
                    <h2 className="text-2xl font-semibold text-slate-50 mt-0.5">{selected.country}</h2>
                  </div>
                  <RiskIndicator level={selected.riskLevel} />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-700/40">
                  <div>
                    <p className="text-xs text-slate-400">Reported Cases</p>
                    <p className="font-mono text-xl font-semibold text-slate-100 tabular-nums mt-0.5">
                      {formatCompact(selected.newCases)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Anomaly Signals</p>
                    <p className="font-mono text-xl font-semibold text-amber-300 tabular-nums mt-0.5">
                      {formatNumber(selected.anomalyCount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Primary Disease</p>
                    <p className="text-sm font-medium text-cyan-300 mt-0.5">{selected.topDisease}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Avg Growth Rate</p>
                    <p className="font-mono text-sm font-medium text-slate-100 tabular-nums mt-0.5">
                      {formatPct(selected.avgGrowth)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-700/40 pt-4 flex-1 flex flex-col min-h-0">
                  <p className="text-xs font-medium text-slate-400 mb-2">
                    All {data.byCountry.length} Monitored Countries
                  </p>
                  <div className="overflow-y-auto max-h-[245px] pr-1 space-y-1">
                    {data.byCountry.map((c) => {
                      const active = c.country === selected.country;
                      return (
                        <button
                          key={c.country}
                          onClick={() => setSelectedName(c.country)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-cyan-500/15 text-cyan-200'
                              : 'text-slate-300 hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">{c.country}</span>
                          <span className="font-mono text-slate-400 tabular-nums shrink-0">
                            {formatCompact(c.newCases)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
