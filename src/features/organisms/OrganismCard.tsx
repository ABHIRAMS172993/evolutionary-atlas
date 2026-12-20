import React from 'react';
import { Dna, GitBranch, Layers, Microscope, Sparkles } from 'lucide-react';
import type { EvolutionaryNodeData } from '../../types/organism.types';
import { LINEAGE_COLORS } from '../evolutionary-tree/utils/treeHelpers';

interface OrganismCardProps {
  organism: EvolutionaryNodeData;
  onClick?: () => void;
}

export const OrganismCard: React.FC<OrganismCardProps> = ({
  organism,
  onClick,
}) => {
  const palette = LINEAGE_COLORS[organism.lineageGroup];
  const Icon =
    organism.nodeType === 'ancestral'
      ? Dna
      : organism.nodeType === 'domain'
        ? Layers
        : organism.nodeType === 'species'
          ? Microscope
          : organism.nodeType === 'clade'
            ? GitBranch
            : Sparkles;

  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/70 ${
        onClick ? 'cursor-pointer transition-colors hover:border-slate-300 dark:hover:border-slate-700' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${palette.badgeBg} ${palette.badgeText}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${palette.badgeBg} ${palette.badgeText}`}
            >
              {organism.rank}
            </span>
            {organism.isExtinct && (
              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Extinct
              </span>
            )}
            {organism.gbifKey && (
              <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                GBIF #{organism.gbifKey}
              </span>
            )}
            {organism.isSimplifiedBranch && (
              <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                Simplified Branch
              </span>
            )}
          </div>
          <h2
            className={`mt-1 text-base font-bold text-slate-900 dark:text-slate-100 ${
              organism.nodeType === 'species' ? 'italic' : ''
            }`}
          >
            {organism.scientificName}
          </h2>
          {organism.commonName && organism.commonName !== organism.name && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {organism.commonName}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
