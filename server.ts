import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  COUNTRIES,
  DATES,
  DISEASES,
  addOrFindCountry,
  buildComparison,
  buildDashboardSummary,
  generateCsvChunk,
  getDataset,
  getRegions,
  getTotalRows,
  queryExplorer,
} from './server/dataEngine.ts';
import { runIsolationForest, runRandomForestForecast } from './server/mlEngine.ts';
import {
  buildProjectZipBuffer,
  listRepoFiles,
  readRepoFile,
} from './server/zipPackager.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

function strParam(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val.trim() : fallback;
}

function numParam(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

async function startServer() {
  // Warm deterministic synthetic dataset at startup (164,250 baseline records)
  getDataset();

  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/meta', (_req, res) => {
    res.json({
      countries: COUNTRIES,
      diseases: DISEASES,
      regions: getRegions(),
      dateRange: { start: DATES[0], end: DATES[DATES.length - 1] },
      totalRecords: getTotalRows(),
    });
  });

  app.post('/api/countries', (req, res) => {
    try {
      const name = strParam(req.body?.name);
      const { country, created } = addOrFindCountry(name);
      res.status(created ? 201 : 200).json({
        country,
        created,
        countries: COUNTRIES,
        regions: getRegions(),
        totalRecords: getTotalRows(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to add country.';
      res.status(400).json({ error: message });
    }
  });

  app.get('/api/dashboard', (req, res) => {
    try {
      const summary = buildDashboardSummary({
        country: strParam(req.query.country, 'All'),
        disease: strParam(req.query.disease, 'All'),
        region: strParam(req.query.region, 'All'),
        startDate: strParam(req.query.startDate),
        endDate: strParam(req.query.endDate),
      });
      res.json(summary);
    } catch (err) {
      console.error('dashboard error', err);
      res.status(500).json({ error: 'Failed to compute dashboard summary.' });
    }
  });

  app.get('/api/anomalies', (req, res) => {
    try {
      const result = runIsolationForest({
        country: strParam(req.query.country, 'All'),
        disease: strParam(req.query.disease, 'All'),
        contamination: numParam(req.query.contamination, 0.05),
        nEstimators: numParam(req.query.nEstimators, 80),
      });
      res.json(result);
    } catch (err) {
      console.error('anomalies error', err);
      res.status(500).json({ error: 'Failed to run Isolation Forest anomaly detection.' });
    }
  });

  app.get('/api/predict', (req, res) => {
    try {
      const result = runRandomForestForecast({
        country: strParam(req.query.country, 'India'),
        disease: strParam(req.query.disease, 'Dengue'),
        horizon: numParam(req.query.horizon, 14),
        nEstimators: numParam(req.query.nEstimators, 45),
        maxDepth: numParam(req.query.maxDepth, 6),
        trainRatio: numParam(req.query.trainRatio, 0.8),
      });
      res.json(result);
    } catch (err) {
      console.error('predict error', err);
      res.status(500).json({ error: 'Failed to run Random Forest forecast.' });
    }
  });

  app.get('/api/compare', (req, res) => {
    try {
      const countriesRaw = strParam(req.query.countries, 'India,Brazil,United States,Nigeria');
      const diseasesRaw = strParam(req.query.diseases, '');
      const countries = countriesRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6);
      const diseases = diseasesRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const result = buildComparison(countries, diseases);
      res.json(result);
    } catch (err) {
      console.error('compare error', err);
      res.status(500).json({ error: 'Failed to compare selected countries.' });
    }
  });

  app.get('/api/explorer', (req, res) => {
    try {
      const sortDirRaw = strParam(req.query.sortDir, 'desc');
      const result = queryExplorer({
        search: strParam(req.query.search),
        country: strParam(req.query.country, 'All'),
        disease: strParam(req.query.disease, 'All'),
        region: strParam(req.query.region, 'All'),
        startDate: strParam(req.query.startDate),
        endDate: strParam(req.query.endDate),
        sortBy: strParam(req.query.sortBy, 'date'),
        sortDir: sortDirRaw === 'asc' ? 'asc' : 'desc',
        page: numParam(req.query.page, 1),
        pageSize: numParam(req.query.pageSize, 25),
      });
      res.json(result);
    } catch (err) {
      console.error('explorer error', err);
      res.status(500).json({ error: 'Failed to query dataset explorer.' });
    }
  });

  app.get('/api/export-csv', (req, res) => {
    try {
      const csv = generateCsvChunk({
        country: strParam(req.query.country, 'All'),
        disease: strParam(req.query.disease, 'All'),
        region: strParam(req.query.region, 'All'),
        startDate: strParam(req.query.startDate),
        endDate: strParam(req.query.endDate),
        limit: Math.min(getTotalRows(), Math.max(100, Math.round(numParam(req.query.limit, getTotalRows())))),
      });
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="disease_data.csv"');
      res.send(csv);
    } catch (err) {
      console.error('csv export error', err);
      res.status(500).json({ error: 'Failed to export CSV.' });
    }
  });

  app.get('/api/repo-files', (_req, res) => {
    try {
      res.json({ files: listRepoFiles() });
    } catch (err) {
      console.error('repo-files error', err);
      res.status(500).json({ error: 'Failed to list repository files.' });
    }
  });

  app.get('/api/repo-file', (req, res) => {
    const relPath = strParam(req.query.path);
    if (!relPath) {
      res.status(400).json({ error: 'Missing path parameter.' });
      return;
    }
    const found = readRepoFile(relPath);
    if (!found) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.json(found);
  });

  app.get('/api/download-zip', async (_req, res) => {
    try {
      const zipBuffer = await buildProjectZipBuffer();
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="AI-EPIDEMIC-WATCH.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch (err) {
      console.error('zip download error', err);
      res.status(500).json({ error: 'Failed to package project ZIP.' });
    }
  });

  // Vite dev middleware vs static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI-EPIDEMIC WATCH running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
