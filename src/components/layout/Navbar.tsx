import React from 'react';
import {
  BookOpen,
  Compass,
  Dna,
  GitCompare,
  Home,
  Info,
  Menu,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { useTreeStore } from '../../store/treeStore';

export const Navbar: React.FC = () => {
  const currentView = useTreeStore((s) => s.currentView);
  const setView = useTreeStore((s) => s.setView);
  const activeModal = useTreeStore((s) => s.activeModal);
  const setActiveModal = useTreeStore((s) => s.setActiveModal);
  const setSearchOpen = useTreeStore((s) => s.setSearchOpen);
  const toggleTheme = useTreeStore((s) => s.toggleTheme);
  const theme = useTreeStore((s) => s.theme);
  const toggleSidebar = useTreeStore((s) => s.toggleSidebar);

  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#070b14]/85">
      <div className="flex items-center gap-3">
        {currentView === 'explore' && (
          <button
            type="button"
            onClick={toggleSidebar}
            title="Toggle navigation sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setView('home');
            setActiveModal('none');
          }}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Dna className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold tracking-[0.16em] text-slate-900 dark:text-slate-100">
              CLADISTICS EXPLORER
            </span>
            <span className="hidden text-[10px] text-slate-500 dark:text-slate-400 sm:block">
              Interactive Phylogenetic Tree of Life
            </span>
          </div>
        </button>
      </div>

      <nav className="hidden items-center gap-1 md:flex">
        <button
          type="button"
          onClick={() => {
            setView('home');
            setActiveModal('none');
          }}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            currentView === 'home' && activeModal === 'none'
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <Home className="h-3.5 w-3.5" />
          Home
        </button>

        <button
          type="button"
          onClick={() => {
            setView('explore');
            setActiveModal('none');
          }}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            currentView === 'explore' && activeModal === 'none'
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          Explore
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('compare')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeModal === 'compare'
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <GitCompare className="h-3.5 w-3.5" />
          Compare
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('about')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeModal === 'about'
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <Info className="h-3.5 w-3.5" />
          About
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('references')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeModal === 'references'
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          References
        </button>
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden rounded border border-slate-300 px-1 text-[10px] font-medium text-slate-400 dark:border-slate-700 lg:inline">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
};
