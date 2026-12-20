import React from 'react';

const FILTERS = [
  { id: 'all', label: 'All Lineages' },
  { id: 'bacteria', label: 'Bacteria' },
  { id: 'archaea', label: 'Archaea' },
  { id: 'eukarya', label: 'Eukarya' },
];

interface SearchFiltersProps {
  activeFilter: string;
  onChange: (filter: string) => void;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  activeFilter,
  onChange,
}) => {
  return (
    <div className="flex flex-wrap gap-1.5">
      {FILTERS.map((f) => {
        const active = activeFilter === f.id;
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange(f.id)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {f.label}
          </button>
        );
      })}
    </div>
  );
};
