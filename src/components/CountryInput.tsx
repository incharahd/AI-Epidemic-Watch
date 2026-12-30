import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Search } from 'lucide-react';
import type { CountryMeta } from '../types.ts';

interface CountryInputProps {
  countries: CountryMeta[];
  value: string;
  onChange: (value: string) => void;
  onAddCountry: (name: string) => Promise<CountryMeta | null>;
  allowAll?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function CountryInput({
  countries,
  value,
  onChange,
  onAddCountry,
  allowAll = false,
  label,
  placeholder = 'Type or select country...',
  className = '',
}: CountryInputProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
        setError(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.isoCode.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );
  }, [countries, query]);

  const exactMatch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    if (allowAll && (q === 'all' || q === 'all countries')) return true;
    return countries.some((c) => c.name.toLowerCase() === q);
  }, [countries, query, allowAll]);

  const handleSelectExisting = (name: string) => {
    onChange(name);
    setQuery('');
    setOpen(false);
    setError(null);
  };

  const handleCreate = async (rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      const added = await onAddCountry(trimmed);
      if (added) {
        onChange(added.name);
        setQuery('');
        setOpen(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to add country.');
    } finally {
      setBusy(false);
    }
  };

  const displayValue = open ? query : value === 'All' ? 'All Countries' : value;

  return (
    <div ref={containerRef} className={`relative flex flex-col gap-1 min-w-[175px] ${className}`}>
      {label ? <label className="text-xs text-slate-400">{label}</label> : null}
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 pointer-events-none" />
        <input
          type="text"
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setQuery('');
          }}
          onChange={(e) => {
            setOpen(true);
            setQuery(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const q = query.trim();
              if (!q) return;
              if (allowAll && (q.toLowerCase() === 'all' || q.toLowerCase() === 'all countries')) {
                handleSelectExisting('All');
                return;
              }
              const match = countries.find((c) => c.name.toLowerCase() === q.toLowerCase());
              if (match) {
                handleSelectExisting(match.name);
              } else {
                void handleCreate(q);
              }
            } else if (e.key === 'Escape') {
              setOpen(false);
              setQuery('');
            }
          }}
          className="w-full bg-[#091326] border border-slate-700/70 rounded-lg pl-8 pr-7 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-full mt-1 z-40 rounded-lg bg-[#091326] border border-slate-700/80 shadow-2xl overflow-hidden min-w-[220px]">
          {error ? (
            <p className="px-3 py-2 text-[11px] text-rose-300 border-b border-slate-800">{error}</p>
          ) : null}

          {!exactMatch && query.trim().length > 0 ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCreate(query)}
              className="w-full px-3 py-2 text-left text-xs font-medium text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border-b border-slate-800 flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {busy ? 'Generating synthetic data...' : `Add & monitor "${query.trim()}"`}
              </span>
            </button>
          ) : null}

          <div className="max-h-52 overflow-y-auto py-1">
            {allowAll && (!query.trim() || 'all countries'.includes(query.trim().toLowerCase())) ? (
              <button
                type="button"
                onClick={() => handleSelectExisting('All')}
                className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between gap-2 hover:bg-slate-800/70 cursor-pointer ${
                  value === 'All' ? 'text-cyan-300 font-medium' : 'text-slate-200'
                }`}
              >
                <span>All Countries</span>
                {value === 'All' ? <Check className="w-3.5 h-3.5 shrink-0" /> : null}
              </button>
            ) : null}

            {filtered.map((c) => {
              const active = c.name === value;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleSelectExisting(c.name)}
                  className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between gap-2 hover:bg-slate-800/70 cursor-pointer ${
                    active ? 'text-cyan-300 font-medium' : 'text-slate-200'
                  }`}
                >
                  <span className="truncate">
                    {c.name}
                    {c.isCustom ? (
                      <span className="ml-1.5 text-[10px] text-teal-400">(Added)</span>
                    ) : null}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono shrink-0">
                    {active ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : c.isoCode}
                  </span>
                </button>
              );
            })}

            {filtered.length === 0 && !query.trim() ? (
              <p className="px-3 py-2 text-xs text-slate-500">No countries found.</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
