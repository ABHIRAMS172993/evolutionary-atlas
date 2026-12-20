import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SearchResultItem } from '../../types/organism.types';
import { LINEAGE_COLORS } from '../evolutionary-tree/utils/treeHelpers';

interface SearchResultsProps {
  results: SearchResultItem[];
  onSelect: (nodeId: string) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  onSelect,
}) => {
  if (results.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
        No matching organisms, clades, or taxonomic groups found.
      </div>
    );
  }

  return (
    <div className="max-h-[52vh] space-y-1 overflow-y-auto pr-1">
      {results.map(({ node }) => {
        const palette = LINEAGE_COLORS[node.lineageGroup];
        return (
          <button
            key={node.id}
            type="button"
            onClick={() => onSelect(node.id)}
            className="group flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/60"
          >
            <div className="min-w-0 pr-3">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: palette.dot }}
                />
                <span
                  className={`truncate text-sm font-semibold text-slate-900 dark:text-slate-100 ${
                    node.nodeType === 'species' ? 'italic' : ''
                  }`}
                >
                  {node.name}
                </span>
                {node.commonName && node.commonName !== node.name && (
                  <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                    ({node.commonName})
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-2 pl-4 text-xs text-slate-500 dark:text-slate-400">
                <span className={`font-medium ${palette.badgeText}`}>
                  {node.rank}
                </span>
                <span>•</span>
                <span className="truncate">{node.description}</span>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        );
      })}
    </div>
  );
};
