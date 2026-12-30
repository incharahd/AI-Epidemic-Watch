import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { generateCsvChunk } from './dataEngine.ts';
import type { RepoFileNode } from '../src/types.ts';

const REPO_ROOT = path.resolve(process.cwd(), 'AI-EPIDEMIC-WATCH');

function categorize(relPath: string): { category: string; description: string } {
  if (relPath === 'app.py') return { category: 'Entry Point', description: 'Streamlit landing page & theme layout' };
  if (relPath === 'train_models.py') return { category: 'ML Pipeline', description: 'CLI script to regenerate data & train .pkl models' };
  if (relPath.startsWith('src/')) return { category: 'Core Module', description: 'Data generation, ML models, evaluation & charts' };
  if (relPath.startsWith('pages/')) return { category: 'Dashboard Page', description: 'Connected Streamlit multi-page module' };
  if (relPath.startsWith('.github/')) return { category: 'CI / GitHub', description: 'GitHub Actions Python syntax & smoke checks' };
  if (relPath.startsWith('screenshots/')) return { category: 'Assets', description: 'Screenshot capture guide for README' };
  if (relPath === 'requirements.txt') return { category: 'Config', description: 'Pinned compatible Python dependencies' };
  if (relPath === 'README.md') return { category: 'Docs', description: 'Installation, GitHub upload & architecture guide' };
  if (relPath === 'LICENSE') return { category: 'Docs', description: 'MIT open-source license' };
  if (relPath === 'CONTRIBUTING.md') return { category: 'Docs', description: 'Contributor guidelines & standards' };
  return { category: 'Config', description: 'Repository configuration file' };
}

function walkFiles(dir: string, base: string, acc: string[]): void {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '__pycache__' || entry.name.endsWith('.pyc')) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(base, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      walkFiles(full, base, acc);
    } else if (entry.isFile()) {
      acc.push(rel);
    }
  }
}

export function listRepoFiles(): RepoFileNode[] {
  const rels: string[] = [];
  walkFiles(REPO_ROOT, REPO_ROOT, rels);
  rels.sort();

  const nodes: RepoFileNode[] = rels.map((rel) => {
    const stat = fs.statSync(path.join(REPO_ROOT, rel));
    const meta = categorize(rel);
    return {
      path: rel,
      category: meta.category,
      description: meta.description,
      sizeBytes: stat.size,
    };
  });

  // Virtual pre-generated dataset included inside the downloadable ZIP
  nodes.push({
    path: 'data/disease_data.csv',
    category: 'Dataset',
    description: 'Pre-generated 164,250-row synthetic CSV (30 countries × 15 diseases × 365 days)',
    sizeBytes: 11850000,
  });

  return nodes.sort((a, b) => a.path.localeCompare(b.path));
}

export function readRepoFile(requestedRelPath: string): { path: string; content: string } | null {
  const rels: string[] = [];
  walkFiles(REPO_ROOT, REPO_ROOT, rels);
  const allowed = new Set(rels);
  if (!allowed.has(requestedRelPath)) return null;
  const full = path.resolve(REPO_ROOT, requestedRelPath);
  if (!full.startsWith(REPO_ROOT + path.sep)) return null;
  const content = fs.readFileSync(full, 'utf-8');
  return { path: requestedRelPath, content };
}

export async function buildProjectZipBuffer(): Promise<Buffer> {
  const zip = new JSZip();
  const rootFolder = zip.folder('AI-EPIDEMIC-WATCH');
  if (!rootFolder) throw new Error('Could not initialize ZIP archive');

  const rels: string[] = [];
  walkFiles(REPO_ROOT, REPO_ROOT, rels);
  for (const rel of rels) {
    const full = path.join(REPO_ROOT, rel);
    const data = fs.readFileSync(full);
    rootFolder.file(rel, data);
  }

  // Include the full synthetic 164,250-row dataset inside data/disease_data.csv
  const csv = generateCsvChunk({});
  rootFolder.file('data/disease_data.csv', csv);

  // Add placeholder directory for models
  rootFolder.file(
    'models/README.md',
    '# Trained Models Directory\n\nRun `python train_models.py` locally to generate:\n- `models/anomaly_model.pkl` (Isolation Forest)\n- `models/prediction_model.pkl` (Random Forest Regressor)\n'
  );

  return zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}
