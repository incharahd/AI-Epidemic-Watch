import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderGit2, Terminal } from 'lucide-react';
import type { DiseaseMeta, RepoFileNode } from '../types.ts';

interface Props {
  diseases: DiseaseMeta[];
  onDownloadZip: () => void;
  zipBusy: boolean;
}

const WINDOWS_COMMANDS = `python -m venv venv
venv\\Scripts\\activate
python -m pip install -r requirements.txt
python -m streamlit run app.py`;

const GITHUB_COMMANDS = `git init
git add .
git commit -m "Initial commit - AI Epidemic Watch"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main`;

function CopyBlock({ title, code, icon: Icon }: { title: string; code: string; icon: typeof Terminal }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <Icon className="w-4 h-4 text-cyan-400" />
          {title}
        </div>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-slate-300 bg-[#091326] border border-slate-700/60 hover:border-cyan-400 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-cyan-200 bg-[#060D1A]/80 overflow-x-auto leading-relaxed">
        {code}
      </pre>
    </div>
  );
}

export function AboutProjectPage({ diseases, onDownloadZip, zipBusy }: Props) {
  const [files, setFiles] = useState<RepoFileNode[]>([]);
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const [previewContent, setPreviewContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState(false);

  useEffect(() => {
    fetch('/api/repo-files')
      .then((r) => r.json())
      .then((j: { files?: RepoFileNode[] }) => {
        setFiles(j.files ?? []);
      })
      .catch(() => {
        setFiles([]);
      });
  }, []);

  const openFile = async (relPath: string) => {
    if (relPath === 'data/disease_data.csv') return;
    setPreviewPath(relPath);
    setLoadingFile(true);
    try {
      const res = await fetch(`/api/repo-file?path=${encodeURIComponent(relPath)}`);
      if (res.ok) {
        const json = (await res.json()) as { content: string };
        setPreviewContent(json.content);
      } else {
        setPreviewContent('Unable to preview this file.');
      }
    } catch {
      setPreviewContent('Unable to load file preview.');
    } finally {
      setLoadingFile(false);
    }
  };

  return (
    <div className="space-y-8 animate-view">
      {/* Architecture Banner */}
      <section className="glass-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 sm:p-8 flex flex-col justify-center gap-4">
          <p className="text-xs font-medium text-cyan-400">
            College AI/ML Mini-Project &middot; Complete GitHub-Ready Package
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50">
            System Architecture &amp; Full Documentation
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            AI-EPIDEMIC WATCH pairs this live interactive analytics application with a complete,
            downloadable <strong className="text-slate-100">Python + Streamlit + Scikit-learn</strong> repository
            including synthetic data generation, Isolation Forest anomaly detection, Random Forest forecasting,
            MIT license, README, and GitHub Actions CI checks.
          </p>
          <div className="pt-1">
            <button
              onClick={onDownloadZip}
              disabled={zipBusy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {zipBusy ? 'Building ZIP Archive...' : 'Download AI-EPIDEMIC-WATCH.zip'}
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[210px] bg-[#060D1A]">
          <img
            src="/src/assets/images/ml_analytics_banner_1798640013896.jpg"
            alt="Layered decision tree and forecasting architecture"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#091326]/85 via-transparent to-transparent pointer-events-none hidden lg:block" />
        </div>
      </section>

      {/* Academic Documentation Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Problem Statement &amp; Objectives</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Public-health surveillance involves tracking hundreds of concurrent disease time series across regions.
            Static manual thresholds struggle with seasonal waves and miss multivariate shifts. This project builds an
            automated pipeline demonstrating how unsupervised anomaly detection and supervised time-series forecasting
            surface early signals for human review.
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
            <li>Generate a reproducible 164,250-row synthetic epidemiological dataset.</li>
            <li>Preprocess counts and engineer 7-day rolling averages, growth rates, and z-scores.</li>
            <li>Detect statistical anomalies with Isolation Forest and explain every flagged point.</li>
            <li>Forecast short-term counts with Random Forest Regression and leak-free chronological splits.</li>
          </ul>
        </div>

        <div className="glass-panel rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Existing vs Proposed System</h3>
          <div className="space-y-3 text-xs leading-relaxed">
            <div className="pb-3 border-b border-slate-700/40">
              <p className="font-semibold text-slate-200 mb-1">Existing Approach</p>
              <p className="text-slate-400">
                Fragmented spreadsheets, manual threshold rules, delayed visual reporting, and lack of
                explainability or reproducible ML evaluation.
              </p>
            </div>
            <div>
              <p className="font-semibold text-cyan-300 mb-1">Proposed Platform (AI-EPIDEMIC WATCH)</p>
              <p className="text-slate-300">
                Unified interactive dashboard combining geospatial risk mapping, multi-country comparisons,
                Isolation Forest outlier detection, Random Forest forecasting (MAE, RMSE, R²), transparent
                risk prioritization, and downloadable CSV + Python source code.
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Limitations &amp; Ethics</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            All records are <strong className="text-amber-300 font-medium">synthetically simulated</strong> and never
            represent real WHO, CDC, or national surveillance reports. Anomaly alerts indicate statistical deviations
            requiring domain investigation—never medically validated outbreak confirmations or treatment guidance.
          </p>
        </div>

        <div className="glass-panel rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Future Enhancements</h3>
          <ul className="text-sm text-slate-300 space-y-1.5 list-disc pl-4">
            <li>Connect verified public-health open-data APIs (WHO GHO, ECDC).</li>
            <li>Benchmark gradient boosting (XGBoost/LightGBM) and sequence models (LSTM/TFT).</li>
            <li>Incorporate cross-border mobility graphs and vaccination-coverage covariates.</li>
            <li>Add scheduled email/webhook summaries for high-priority review queues.</li>
          </ul>
        </div>
      </section>

      {/* Windows & GitHub Commands */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <CopyBlock
          title="Windows & VS Code Setup (PowerShell)"
          icon={Terminal}
          code={WINDOWS_COMMANDS}
        />
        <CopyBlock
          title="GitHub Repository Upload (PowerShell)"
          icon={FolderGit2}
          code={GITHUB_COMMANDS}
        />
      </section>

      {/* Disease Schema Table */}
      <section className="glass-panel rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700/40">
          <h3 className="text-base font-semibold text-slate-100">15 Monitored Infectious Diseases (Synthetic Profiles)</h3>
          <p className="text-xs text-slate-400">
            Combined with 30 countries across 8 regions for 365 daily records (164,250 total rows)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#091326] text-slate-400 border-b border-slate-700/50">
              <tr>
                <th className="py-2.5 px-4 font-medium">Disease</th>
                <th className="py-2.5 px-4 font-medium">Category</th>
                <th className="py-2.5 px-4 font-medium">Transmission</th>
                <th className="py-2.5 px-4 font-medium text-right">Base Incidence</th>
                <th className="py-2.5 px-4 font-medium text-right">Synthetic CFR</th>
                <th className="py-2.5 px-4 font-medium text-right">Recovery Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {diseases.map((d) => (
                <tr key={d.name} className="hover:bg-slate-800/40">
                  <td className="py-2 px-4 font-medium text-slate-100">{d.name}</td>
                  <td className="py-2 px-4 text-slate-300">{d.category}</td>
                  <td className="py-2 px-4 text-slate-400">{d.transmission}</td>
                  <td className="py-2 px-4 font-mono text-right text-slate-300 tabular-nums">{d.baseCases}</td>
                  <td className="py-2 px-4 font-mono text-right text-rose-300/90 tabular-nums">
                    {(d.cfr * 100).toFixed(2)}%
                  </td>
                  <td className="py-2 px-4 font-mono text-right text-teal-300/90 tabular-nums">
                    {(d.recoveryRate * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Repository File Browser */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 glass-panel rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-700/40">
            <h3 className="text-base font-semibold text-slate-100">GitHub Repository Contents</h3>
            <p className="text-xs text-slate-400">
              {files.length} files packaged in AI-EPIDEMIC-WATCH.zip &middot; Click any Python/doc file to preview
            </p>
          </div>
          <div className="overflow-y-auto max-h-[380px] divide-y divide-slate-800/60">
            {files.map((f) => {
              const active = previewPath === f.path;
              const clickable = f.path !== 'data/disease_data.csv';
              return (
                <button
                  key={f.path}
                  onClick={() => openFile(f.path)}
                  disabled={!clickable}
                  className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                    active ? 'bg-cyan-500/15 text-cyan-200' : 'hover:bg-slate-800/50 text-slate-300'
                  } ${clickable ? 'cursor-pointer' : 'cursor-default opacity-80'}`}
                >
                  <div className="min-w-0">
                    <p className="font-mono truncate">{f.path}</p>
                    <p className="text-[11px] text-slate-500 truncate">{f.description}</p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 shrink-0 tabular-nums">
                    {f.sizeBytes >= 1024 * 1024
                      ? `${(f.sizeBytes / (1024 * 1024)).toFixed(1)} MB`
                      : `${(f.sizeBytes / 1024).toFixed(1)} KB`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-7 glass-panel rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-700/40 flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-slate-100 font-mono truncate">
              {previewPath ?? 'Source Code Preview'}
            </h3>
          </div>
          <div className="flex-1 bg-[#060D1A]/85 p-4 overflow-auto max-h-[380px]">
            {loadingFile ? (
              <p className="text-xs text-slate-400">Loading source file...</p>
            ) : previewPath ? (
              <pre className="text-[11.5px] font-mono text-slate-200 leading-relaxed whitespace-pre">
                {previewContent}
              </pre>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">
                Select any Python module, Streamlit page, GitHub workflow, or documentation file on the left to inspect its complete implementation directly.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
