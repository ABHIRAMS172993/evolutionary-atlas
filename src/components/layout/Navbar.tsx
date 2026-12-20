import React from 'react';
import { Dna, Menu, Moon, Search, Sun } from 'lucide-react';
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

  const navItems: Array<{
    label: string;
    isActive: boolean;
    onClick: () => void;
  }> = [
    {
      label: 'Home',
      isActive: currentView === 'home' && activeModal === 'none',
      onClick: () => {
        setView('home');
        setActiveModal('none');
      },
    },
    {
      label: 'Explore',
      isActive: currentView === 'explore' && activeModal === 'none',
      onClick: () => {
        setView('explore');
        setActiveModal('none');
      },
    },
    {
      label: 'Compare',
      isActive: activeModal === 'compare',
      onClick: () => setActiveModal('compare'),
    },
    {
      label: 'About',
      isActive: activeModal === 'about',
      onClick: () => setActiveModal('about'),
    },
    {
      label: 'References',
      isActive: activeModal === 'references',
      onClick: () => setActiveModal('references'),
    },
  ];

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/80 sm:px-6">
      {/* Left: Mobile Sidebar Toggle + Brand Lockup */}
      <div className="flex items-center gap-2.5">
        {currentView === 'explore' && (
          <button
            type="button"
            onClick={toggleSidebar}
            title="Toggle navigation sidebar"
            aria-label="Toggle navigation sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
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
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Dna className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            Cladistics Explorer
          </span>
        </button>
      </div>

      {/* Center: Text-Only Navigation Pills */}
      <nav
        aria-label="Primary navigation"
        className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 dark:bg-white/[0.04] md:flex"
      >
        {navItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`rounded-full px-3.5 py-1 text-xs transition-all ${
              item.isActive
                ? 'bg-white font-medium text-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:bg-white/10 dark:text-white dark:ring-white/10'
                : 'font-normal text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Right: Command-Palette Search + Theme Toggle */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex h-9 items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 text-sm text-slate-500 transition-colors hover:bg-slate-100/80 hover:text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-200 sm:w-56"
        >
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <span className="hidden sm:inline">Search species...</span>
          </span>
          <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-slate-400 dark:border-white/15 dark:bg-slate-900 sm:inline">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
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
