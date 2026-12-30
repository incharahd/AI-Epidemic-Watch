import { useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Database,
  Download,
  GitCompareArrows,
  Globe2,
  Home,
  Menu,
  ShieldAlert,
  TrendingUp,
  X,
} from 'lucide-react';
import type { PageId } from '../types.ts';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Global Dashboard', icon: Activity },
  { id: 'detection', label: 'AI Outbreak Detection', icon: BrainCircuit },
  { id: 'prediction', label: 'Prediction Centre', icon: TrendingUp },
  { id: 'map', label: 'Global Outbreak Map', icon: Globe2 },
  { id: 'comparison', label: 'Country Comparison', icon: GitCompareArrows },
  { id: 'warnings', label: 'Early Warning Centre', icon: ShieldAlert },
  { id: 'insights', label: 'Model Insights', icon: BarChart3 },
  { id: 'explorer', label: 'Data Explorer', icon: Database },
  { id: 'about', label: 'About Project', icon: BookOpen },
];

interface AppShellProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  onDownloadZip: () => void;
  zipBusy: boolean;
  children: ReactNode;
}

export function AppShell({
  activePage,
  onSelectPage,
  onDownloadZip,
  zipBusy,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentItem = NAV_ITEMS.find((i) => i.id === activePage) ?? NAV_ITEMS[0];

  const handleNav = (id: PageId) => {
    onSelectPage(id);
    setDrawerOpen(false);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#081224] border-r border-slate-800/80">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
        <button
          onClick={() => handleNav('home')}
          className="text-left cursor-pointer"
        >
          <span className="font-display font-bold text-base tracking-tight text-slate-50 block whitespace-nowrap">
            AI-EPIDEMIC WATCH
          </span>
        </button>
        <button
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activePage;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/25'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/80 space-y-2">
        <button
          onClick={onDownloadZip}
          disabled={zipBusy}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/25 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5" />
          {zipBusy ? 'Packaging ZIP...' : 'Download Project ZIP'}
        </button>
        <p className="text-[11px] text-slate-500 text-center">
          Synthetic Data &middot; Academic Build
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen ambient-bg flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{sidebarContent}</div>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-[#060D1A]/85 backdrop-blur-md border-b border-slate-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800/70 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">Monitor</span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-100 truncate">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <button
            onClick={onDownloadZip}
            disabled={zipBusy}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{zipBusy ? 'Packaging...' : 'Download ZIP'}</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
