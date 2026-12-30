import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell.tsx';
import { ErrorPanel, LoadingPanel } from './components/SharedUI.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { GlobalDashboardPage } from './pages/GlobalDashboardPage.tsx';
import { OutbreakDetectionPage } from './pages/OutbreakDetectionPage.tsx';
import { PredictionCentrePage } from './pages/PredictionCentrePage.tsx';
import { GlobalMapPage } from './pages/GlobalMapPage.tsx';
import { CountryComparisonPage } from './pages/CountryComparisonPage.tsx';
import { EarlyWarningPage } from './pages/EarlyWarningPage.tsx';
import { ModelInsightsPage } from './pages/ModelInsightsPage.tsx';
import { DataExplorerPage } from './pages/DataExplorerPage.tsx';
import { AboutProjectPage } from './pages/AboutProjectPage.tsx';
import { triggerDownload } from './utils/format.ts';
import type { CountryMeta, DashboardSummary, DiseaseMeta, PageId } from './types.ts';

interface MetaResponse {
  countries: CountryMeta[];
  diseases: DiseaseMeta[];
  regions: string[];
  dateRange: { start: string; end: string };
  totalRecords: number;
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [homeSummary, setHomeSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  const loadBootstrap = useCallback(async () => {
    setError(null);
    try {
      const [metaRes, dashRes] = await Promise.all([
        fetch('/api/meta'),
        fetch('/api/dashboard'),
      ]);
      if (!metaRes.ok || !dashRes.ok) {
        throw new Error('Could not initialize epidemiological dataset from backend.');
      }
      setMeta((await metaRes.json()) as MetaResponse);
      setHomeSummary((await dashRes.json()) as DashboardSummary);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Initialization error.');
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const handleAddCountry = useCallback(async (name: string): Promise<CountryMeta | null> => {
    const res = await fetch('/api/countries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const payload = (await res.json()) as {
      country?: CountryMeta;
      created?: boolean;
      countries?: CountryMeta[];
      regions?: string[];
      totalRecords?: number;
      error?: string;
    };
    if (!res.ok || !payload.country) {
      throw new Error(payload.error || 'Could not add country.');
    }
    setMeta((prev) =>
      prev
        ? {
            ...prev,
            countries: payload.countries ?? prev.countries,
            regions: payload.regions ?? prev.regions,
            totalRecords: payload.totalRecords ?? prev.totalRecords,
          }
        : prev
    );
    if (payload.created) {
      // Refresh Home KPI snapshot asynchronously so counts stay accurate
      fetch('/api/dashboard')
        .then((r) => (r.ok ? r.json() : null))
        .then((dash: DashboardSummary | null) => {
          if (dash) setHomeSummary(dash);
        })
        .catch(() => {});
    }
    return payload.country;
  }, []);

  const handleDownloadZip = async () => {
    setZipBusy(true);
    try {
      const res = await fetch('/api/download-zip');
      if (!res.ok) throw new Error('ZIP packaging failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      triggerDownload(url, 'AI-EPIDEMIC-WATCH.zip');
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      triggerDownload('/api/download-zip', 'AI-EPIDEMIC-WATCH.zip');
    } finally {
      setZipBusy(false);
    }
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell
      activePage={activePage}
      onSelectPage={handleNavigate}
      onDownloadZip={handleDownloadZip}
      zipBusy={zipBusy}
    >
      {error ? <ErrorPanel message={error} onRetry={loadBootstrap} /> : null}
      {!meta && !error ? <LoadingPanel label="Loading AI-EPIDEMIC WATCH dataset (164,250 records)..." /> : null}

      {meta ? (
        <>
          {activePage === 'home' ? (
            <HomePage
              summary={homeSummary}
              onNavigate={handleNavigate}
              onDownloadZip={handleDownloadZip}
              zipBusy={zipBusy}
            />
          ) : null}
          {activePage === 'dashboard' ? (
            <GlobalDashboardPage
              countries={meta.countries}
              diseases={meta.diseases}
              regions={meta.regions}
              dateBounds={meta.dateRange}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'detection' ? (
            <OutbreakDetectionPage
              countries={meta.countries}
              diseases={meta.diseases}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'prediction' ? (
            <PredictionCentrePage
              countries={meta.countries}
              diseases={meta.diseases}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'map' ? (
            <GlobalMapPage
              countries={meta.countries}
              diseases={meta.diseases}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'comparison' ? (
            <CountryComparisonPage
              countries={meta.countries}
              diseases={meta.diseases}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'warnings' ? <EarlyWarningPage /> : null}
          {activePage === 'insights' ? (
            <ModelInsightsPage
              countries={meta.countries}
              diseases={meta.diseases}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'explorer' ? (
            <DataExplorerPage
              countries={meta.countries}
              diseases={meta.diseases}
              dateBounds={meta.dateRange}
              onAddCountry={handleAddCountry}
            />
          ) : null}
          {activePage === 'about' ? (
            <AboutProjectPage
              diseases={meta.diseases}
              onDownloadZip={handleDownloadZip}
              zipBusy={zipBusy}
            />
          ) : null}
        </>
      ) : null}
    </AppShell>
  );
}
