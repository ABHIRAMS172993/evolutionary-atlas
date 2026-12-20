import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { organismService } from '../../services/organismService';
import { useTreeStore } from '../../store/treeStore';
import { SearchFilters } from '../../features/search/SearchFilters';
import { SearchResults } from '../../features/search/SearchResults';

export const SearchBar: React.FC = () => {
  const isSearchOpen = useTreeStore((s) => s.isSearchOpen);
  const setSearchOpen = useTreeStore((s) => s.setSearchOpen);
  const enterTreeAt = useTreeStore((s) => s.enterTreeAt);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const inputRef = useRef<HTMLInputElement>(null);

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

  const results = useMemo(
    () => organismService.searchNodes(query, filter),
    [query, filter]
  );

  if (!isSearchOpen) return null;

  const handleSelect = (nodeId: string) => {
    enterTreeAt(nodeId);
    setSearchOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 px-4 pt-16 backdrop-blur-sm sm:pt-24"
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
            placeholder="Search by common name, scientific name, clade, or rank (e.g. Homo sapiens, Fungi, Primates)..."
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

        <div className="p-3">
          <SearchResults results={results} onSelect={handleSelect} />
        </div>
      </div>
    </div>
  );
};
