export type NodeCategory =
  | 'ancestral'
  | 'domain'
  | 'clade'
  | 'taxonomic'
  | 'species';

export type LineageGroup = 'luca' | 'bacteria' | 'archaea' | 'eukarya';

export interface ScientificReference {
  title: string;
  authors?: string;
  year?: string;
  source: string;
  url?: string;
}

export interface EvolutionaryNodeData {
  id: string;
  name: string;
  scientificName: string;
  commonName?: string;
  rank: string;
  nodeType: NodeCategory;
  lineageGroup: LineageGroup;
  description: string;
  image?: string;
  parentIds: string[];
  /** Optional secondary/endosymbiotic relationships (e.g., mitochondria from Alphaproteobacteria) */
  symbioticParentIds?: string[];
  childIds: string[];
  evolutionarySignificance: string;
  characteristics: string[];
  references: ScientificReference[];
  isSimplifiedBranch?: boolean;
  isExtinct?: boolean;
  isLiveApiNode?: boolean;
  gbifKey?: number;
  ancestralNote?: string;
}

export interface SearchResultItem {
  node: EvolutionaryNodeData;
  matchedField: 'name' | 'scientificName' | 'commonName' | 'rank' | 'description';
  score: number;
}
