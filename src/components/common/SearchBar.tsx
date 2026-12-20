import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Loader2, Search, X } from 'lucide-react';
import {
  attachLiveTaxonToTree,
  searchLiveTaxa,
  type LiveTaxonSuggestion,
} from '../../services/liveTaxonomyService';
import { organismService } from '../../services/organismService';
import { useTreeStore } from '../../store/treeStore';
import { SearchFilters } from '../../features/search/SearchFilters';
import { SearchResults } from '../../features/search/SearchResults';

export const SearchBar: React.FC = () => {
  const isSearchOpen = useTreeStore((s) => s.isSearchOpen);
  const setSearchOpen = useTreeStore((s) => s.setSearchOpen);
  const enterTreeAt = useTreeStore((s) => s.enterTreeAt);
  const traceAncestryFor = useTreeStore((s) => s.traceAncestryFor);
  const expandNode = useTreeStore((s) => s.expandNode);
  const setView = useTreeStore((s) => s.setView);
  const bumpDataVersion = useTreeStore((s) => s.bumpDataVersion);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [liveState, setLiveState] = useState<{
    query: string;
    items: LiveTaxonSuggestion[];
  } | null>(null);
  const [attachingKey, setAttachingKey] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();
  const liveLoading =
    isSearchOpen && trimmedQuery.length >= 2 && liveState?.query !== trimmedQuery;
  const liveResults =
    trimmedQuery.length >= 2 && liveState?.query === trimmedQuery
      ? liveState.items
      : [];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      } else if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  // Debounced live GBIF search when query >= 2 chars
  useEffect(() => {
    if (!isSearchOpen || trimmedQuery.length < 2) return;

    const controller = new AbortController();
    const activeQuery = trimmedQuery;
    const timer = setTimeout(() => {
      searchLiveTaxa(activeQuery, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) {
            setLiveState({ query: activeQuery, items });
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setLiveState({ query: activeQuery, items: [] });
          }
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery, isSearchOpen]);

  const results = useMemo(
    () => organismService.searchNodes(query, filter),
    [query, filter]
  );

  if (!isSearchOpen) return null;

  const handleSelectLocal = (nodeId: string) => {
    void enterTreeAt;
    setView('explore');
    traceAncestryFor(nodeId);
    expandNode(nodeId);
    setSearchOpen(false);
  };

  const handleSelectLive = async (item: LiveTaxonSuggestion) => {
    setAttachingKey(item.key);
    try {
      const nodeId = await attachLiveTaxonToTree(item);
      bumpDataVersion();
      setView('explore');
      traceAncestryFor(nodeId);
      expandNode(nodeId);
      setSearchOpen(false);
    } finally {
      setAttachingKey(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-14 backdrop-blur-sm sm:pt-20"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search local 262 taxa or any organism worldwide via GBIF (e.g. Panthera tigris, Sequoia)..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:border-slate-700"
          >
            ESC
          </button>
        </div>

        <div className="border-b border-slate-100 px-4 py-2.5 dark:border-slate-800/80">
          <SearchFilters activeFilter={filter} onChange={setFilter} />
        </div>

        <div className="max-h-[62vh] space-y-4 overflow-y-auto p-3">
          <div>
            <div className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Curated Local Atlas ({results.length})
            </div>
            <SearchResults results={results} onSelect={handleSelectLocal} />
          </div>

          {query.trim().length >= 2 && (
            <div className="border-t border-slate-200/80 pt-3 dark:border-slate-800">
              <div className="mb-1.5 flex items-center justify-between px-2">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Globe className="h-3 w-3" />
                  Live Global Search (GBIF • 2.4M+ Taxa)
                </span>
                {liveLoading && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                )}
              </div>

              {!liveLoading && liveResults.length === 0 ? (
                <p className="px-2 py-3 text-xs text-slate-500 dark:text-slate-400">
                  No additional live GBIF matches found.
                </p>
              ) : (
                <div className="space-y-1">
                  {liveResults.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      disabled={attachingKey === item.key}
                      onClick={() => handleSelectLive(item)}
                      className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition-colors hover:border-emerald-500/30 hover:bg-emerald-500/5 disabled:opacity-60"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                          <span
                            className={`truncate text-sm font-semibold text-slate-900 dark:text-slate-100 ${
                              item.rank?.toUpperCase() === 'SPECIES' ? 'italic' : ''
                            }`}
                          >
                            {item.canonicalName}
                          </span>
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                            {item.rank}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate pl-4 text-xs text-slate-500 dark:text-slate-400">
                          {[item.kingdom, item.phylum, item.class, item.order, item.family]
                            .filter(Boolean)
                            .join(' → ')}
                        </div>
                      </div>
                      {attachingKey === item.key ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-500" />
                      ) : (
                        <span className="shrink-0 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          Add to tree →
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
