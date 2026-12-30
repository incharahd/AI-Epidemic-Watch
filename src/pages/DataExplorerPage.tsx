import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react';
import { CountryInput } from '../components/CountryInput.tsx';
import { ErrorPanel, LoadingPanel } from '../components/SharedUI.tsx';
import { formatCompact, formatNumber, formatPct, triggerDownload } from '../utils/format.ts';
import type { CountryMeta, DiseaseMeta, ExplorerResponse } from '../types.ts';

interface Props {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  dateBounds: { start: string; end: string };
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
}

type SortKey =
  | 'date'
  | 'country'
  | 'disease'
  | 'newCases'
  | 'totalCases'
  | 'deaths'
  | 'recoveries'
  | 'rollingAvg7d'
  | 'growthRate';

export function DataExplorerPage({ countries, diseases, dateBounds, onAddCountry }: Props) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('All');
  const [disease, setDisease] = useState('All');
  const [startDate, setStartDate] = useState(dateBounds.start);
  const [endDate, setEndDate] = useState(dateBounds.end);
  const [sortBy, setSortBy] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<ExplorerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRows = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        search,
        country,
        disease,
        startDate,
        endDate,
        sortBy,
        sortDir,
        page: String(page),
        pageSize: '25',
      });
      const res = await fetch(`/api/explorer?${qs.toString()}`);
      if (!res.ok) throw new Error('Unable to query dataset explorer.');
      setData((await res.json()) as ExplorerResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRows();
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, country, disease, startDate, endDate, sortBy, sortDir, page]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  const handleCsvDownload = () => {
    const qs = new URLSearchParams({ country, disease, startDate, endDate });
    triggerDownload(`/api/export-csv?${qs.toString()}`, 'disease_data_filtered.csv');
  };

  const headers: Array<{ key: SortKey; label: string; numeric?: boolean }> = [
    { key: 'date', label: 'Date' },
    { key: 'country', label: 'Country' },
    { key: 'disease', label: 'Disease' },
    { key: 'totalCases', label: 'Total Cases', numeric: true },
    { key: 'newCases', label: 'New Cases', numeric: true },
    { key: 'deaths', label: 'Deaths', numeric: true },
    { key: 'recoveries', label: 'Recoveries', numeric: true },
    { key: 'rollingAvg7d', label: '7d Avg', numeric: true },
    { key: 'growthRate', label: 'Growth %', numeric: true },
  ];

  return (
    <div className="space-y-6 animate-view">
      {/* Filters & Search */}
      <div className="glass-panel rounded-xl p-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1 flex-1 min-w-[210px]">
          <label className="text-xs text-slate-400">Search Records</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Country, region, disease, or date..."
              className="w-full bg-[#091326] border border-slate-700/70 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <CountryInput
          label="Country (type any)"
          countries={countries}
          value={country}
          onChange={(val) => {
            setCountry(val);
            setPage(1);
          }}
          onAddCountry={onAddCountry}
          allowAll
        />

        <div className="flex flex-col gap-1 min-w-[150px]">
          <label className="text-xs text-slate-400">Disease</label>
          <select
            value={disease}
            onChange={(e) => {
              setDisease(e.target.value);
              setPage(1);
            }}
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

        <div className="flex flex-col gap-1 min-w-[135px]">
          <label className="text-xs text-slate-400">From</label>
          <input
            type="date"
            value={startDate}
            min={dateBounds.start}
            max={endDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[135px]">
          <label className="text-xs text-slate-400">To</label>
          <input
            type="date"
            value={endDate}
            min={startDate}
            max={dateBounds.end}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="bg-[#091326] border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-400"
          />
        </div>

        <button
          onClick={handleCsvDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download CSV
        </button>
      </div>

      {/* Dataset Summary Strip */}
      {data ? (
        <div className="glass-panel rounded-xl px-5 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <span className="text-slate-400">
            Matching Rows:{' '}
            <strong className="font-mono text-slate-100 tabular-nums">{formatNumber(data.totalRows)}</strong>
          </span>
          <span className="text-slate-400">
            Sum New Cases:{' '}
            <strong className="font-mono text-cyan-300 tabular-nums">{formatCompact(data.summary.sumNewCases)}</strong>
          </span>
          <span className="text-slate-400">
            Avg/Row:{' '}
            <strong className="font-mono text-slate-100 tabular-nums">{data.summary.avgNewCases}</strong>
          </span>
          <span className="text-slate-400">
            Deaths:{' '}
            <strong className="font-mono text-slate-100 tabular-nums">{formatCompact(data.summary.sumDeaths)}</strong>
          </span>
          <span className="text-slate-400">
            Peak Daily Row:{' '}
            <strong className="font-mono text-amber-300 tabular-nums">{formatNumber(data.summary.maxNewCases)}</strong>
          </span>
        </div>
      ) : null}

      {error ? <ErrorPanel message={error} onRetry={loadRows} /> : null}
      {loading && !data ? <LoadingPanel label="Querying 164,250 synthetic records..." /> : null}

      {data ? (
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#091326] text-slate-400 border-b border-slate-700/50">
                <tr>
                  {headers.map((h) => (
                    <th
                      key={h.key}
                      onClick={() => toggleSort(h.key)}
                      className={`py-3 px-4 font-medium cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap ${
                        h.numeric ? 'text-right' : 'text-left'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        {h.label}
                        {sortBy === h.key ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-cyan-400" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-cyan-400" />
                          )
                        ) : null}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.rows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      No matching synthetic records found. Adjust your search or filters.
                    </td>
                  </tr>
                ) : (
                  data.rows.map((row, idx) => (
                    <tr
                      key={`${row.country}-${row.disease}-${row.date}-${idx}`}
                      className="hover:bg-slate-800/40"
                    >
                      <td className="py-2.5 px-4 font-mono text-slate-300 whitespace-nowrap">{row.date}</td>
                      <td className="py-2.5 px-4 text-slate-100 whitespace-nowrap">{row.country}</td>
                      <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">{row.disease}</td>
                      <td className="py-2.5 px-4 font-mono text-right text-slate-300 tabular-nums whitespace-nowrap">
                        {formatNumber(row.totalCases)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right text-slate-100 tabular-nums whitespace-nowrap">
                        {formatNumber(row.newCases)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right text-rose-300/90 tabular-nums whitespace-nowrap">
                        {formatNumber(row.deaths)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right text-teal-300/90 tabular-nums whitespace-nowrap">
                        {formatNumber(row.recoveries)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right text-slate-300 tabular-nums whitespace-nowrap">
                        {row.rollingAvg7d.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right text-cyan-300 tabular-nums whitespace-nowrap">
                        {formatPct(row.growthRate)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-5 py-3 border-t border-slate-700/40 flex items-center justify-between gap-4 text-xs">
            <p className="text-slate-400 font-mono tabular-nums">
              Page {formatNumber(data.page)} of {formatNumber(data.totalPages)}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={data.page <= 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#091326] border border-slate-700/60 text-slate-200 hover:border-cyan-400 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={data.page >= data.totalPages}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#091326] border border-slate-700/60 text-slate-200 hover:border-cyan-400 disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
