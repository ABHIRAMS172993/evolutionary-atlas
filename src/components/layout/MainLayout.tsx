import React from 'react';
import { EvolutionTree } from '../../features/evolutionary-tree/components/EvolutionTree';
import { HomePage } from '../../features/home/HomePage';
import { OrganismDetails } from '../../features/organisms/OrganismDetails';
import { OrganismGallery } from '../../features/organisms/OrganismGallery';
import { TaxonomyDetails } from '../../features/taxonomy/TaxonomyDetails';
import { useTreeStore } from '../../store/treeStore';
import { SearchBar } from '../common/SearchBar';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const MainLayout: React.FC = () => {
  const currentView = useTreeStore((s) => s.currentView);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {currentView === 'explore' && <Navbar />}

      {currentView === 'home' ? (
        <HomePage />
      ) : (
        <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#eef2f6] dark:bg-[#050811]">
          {/* Full-workspace cosmic-bioluminescent backdrop */}
          <img
            src="/hero-tree-of-life.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-[0.14] dark:opacity-[0.38]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(238,242,246,0.5)_0%,rgba(238,242,246,0.92)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(5,8,17,0.38)_0%,rgba(5,8,17,0.82)_100%)]"
          />

          {/* Full-bleed interactive canvas */}
          <main className="relative h-full w-full flex-1">
            <EvolutionTree />
          </main>

          {/* Floating glassmorphic sidebars */}
          <Sidebar />
          <OrganismDetails />
        </div>
      )}

      <SearchBar />
      <TaxonomyDetails />
      <OrganismGallery />
    </div>
  );
};
