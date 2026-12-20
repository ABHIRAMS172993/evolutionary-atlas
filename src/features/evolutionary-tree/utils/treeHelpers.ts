import type { LineageGroup, NodeCategory } from '../../../types/organism.types';

export interface LineagePalette {
  border: string;
  borderSelected: string;
  badgeBg: string;
  badgeText: string;
  edge: string;
  dot: string;
  glow: string;
}

export const LINEAGE_COLORS: Record<LineageGroup, LineagePalette> = {
  luca: {
    border: 'border-amber-500/50',
    borderSelected: 'border-amber-400',
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-500 dark:text-amber-300',
    edge: '#d97706',
    dot: '#f59e0b',
    glow: 'shadow-amber-500/20',
  },
  bacteria: {
    border: 'border-sky-500/45',
    borderSelected: 'border-sky-400',
    badgeBg: 'bg-sky-500/15',
    badgeText: 'text-sky-600 dark:text-sky-300',
    edge: '#0284c7',
    dot: '#38bdf8',
    glow: 'shadow-sky-500/20',
  },
  archaea: {
    border: 'border-purple-500/45',
    borderSelected: 'border-purple-400',
    badgeBg: 'bg-purple-500/15',
    badgeText: 'text-purple-600 dark:text-purple-300',
    edge: '#9333ea',
    dot: '#c084fc',
    glow: 'shadow-purple-500/20',
  },
  eukarya: {
    border: 'border-emerald-500/45',
    borderSelected: 'border-emerald-400',
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-600 dark:text-emerald-300',
    edge: '#059669',
    dot: '#34d399',
    glow: 'shadow-emerald-500/20',
  },
};

export function getNodeDimensions(nodeType: NodeCategory): {
  width: number;
  height: number;
} {
  switch (nodeType) {
    case 'ancestral':
      return { width: 276, height: 86 };
    case 'domain':
      return { width: 236, height: 76 };
    case 'species':
      return { width: 248, height: 76 };
    case 'clade':
    case 'taxonomic':
    default:
      return { width: 244, height: 72 };
  }
}
