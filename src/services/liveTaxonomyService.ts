import type {
  EvolutionaryNodeData,
  LineageGroup,
  NodeCategory,
} from '../types/organism.types';
import { organismService } from './organismService';

export interface LiveTaxonSuggestion {
  key: number;
  scientificName: string;
  canonicalName: string;
  rank: string;
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  species?: string;
  status?: string;
}

interface GbifSpeciesRecord {
  key: number;
  scientificName: string;
  canonicalName?: string;
  vernacularName?: string;
  rank?: string;
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  extinct?: boolean;
  numDescendants?: number;
}

function formatRank(rank?: string): string {
  if (!rank) return 'Taxon';
  return rank.charAt(0).toUpperCase() + rank.slice(1).toLowerCase();
}

function inferNodeType(rank?: string): NodeCategory {
  const r = (rank ?? '').toUpperCase();
  if (r === 'SPECIES' || r === 'SUBSPECIES') return 'species';
  if (r === 'KINGDOM' || r === 'DOMAIN') return 'domain';
  return 'taxonomic';
}

function inferLineageGroup(record: Partial<GbifSpeciesRecord>): LineageGroup {
  const k = (record.kingdom ?? '').toLowerCase();
  if (k === 'bacteria') return 'bacteria';
  if (k === 'archaea') return 'archaea';
  return 'eukarya';
}

const RANK_NAME_ALIASES: Record<string, string> = {
  animalia: 'animalia',
  metazoa: 'animalia',
  plantae: 'plantae',
  viridiplantae: 'plantae',
  fungi: 'fungi',
  bacteria: 'bacteria',
  archaea: 'archaea',
  eukarya: 'eukarya',
  proteobacteria: 'pseudomonadota',
  firmicutes: 'bacillota',
  actinobacteria: 'actinomycetota',
  artiodactyla: 'cetartiodactyla',
};

function findLocalAnchor(name?: string): EvolutionaryNodeData | undefined {
  if (!name) return undefined;
  const direct = organismService.findNodeByName(name);
  if (direct) return direct;
  const aliasId = RANK_NAME_ALIASES[name.trim().toLowerCase()];
  if (aliasId) return organismService.getNodeById(aliasId);
  return undefined;
}

export async function searchLiveTaxa(
  query: string,
  signal?: AbortSignal
): Promise<LiveTaxonSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://api.gbif.org/v1/species/suggest?q=${encodeURIComponent(
    trimmed
  )}&limit=12`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];

  const raw = (await res.json()) as LiveTaxonSuggestion[];
  const seen = new Set<string>();
  const results: LiveTaxonSuggestion[] = [];

  for (const item of raw) {
    const label = (item.canonicalName || item.scientificName || '').trim();
    if (!label || seen.has(label.toLowerCase())) continue;
    if (item.status && item.status !== 'ACCEPTED' && item.status !== 'DOUBTFUL') {
      continue;
    }
    seen.add(label.toLowerCase());
    results.push({ ...item, canonicalName: label });
  }

  return results;
}

async function fetchOtolUrl(scientificName: string): Promise<string | undefined> {
  try {
    const res = await fetch('https://api.opentreeoflife.org/v3/tnrs/match_names', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ names: [scientificName] }),
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as {
      results?: Array<{
        matches?: Array<{ taxon?: { ott_id?: number } }>;
      }>;
    };
    const ottId = data.results?.[0]?.matches?.[0]?.taxon?.ott_id;
    return ottId
      ? `https://tree.opentreeoflife.org/opentree/argus/ottol@${ottId}`
      : undefined;
  } catch {
    return undefined;
  }
}

export async function attachLiveTaxonToTree(
  suggestion: LiveTaxonSuggestion
): Promise<string> {
  // If already in local or dynamic dataset, return immediately
  const existing = findLocalAnchor(suggestion.canonicalName);
  if (existing) return existing.id;

  const [detailRes, parentsRes, otolUrl] = await Promise.all([
    fetch(`https://api.gbif.org/v1/species/${suggestion.key}`),
    fetch(`https://api.gbif.org/v1/species/${suggestion.key}/parents`),
    fetchOtolUrl(suggestion.canonicalName),
  ]);

  const detail = detailRes.ok
    ? ((await detailRes.json()) as GbifSpeciesRecord)
    : ({
        key: suggestion.key,
        scientificName: suggestion.scientificName,
        canonicalName: suggestion.canonicalName,
        rank: suggestion.rank,
        kingdom: suggestion.kingdom,
      } as GbifSpeciesRecord);

  const parents = parentsRes.ok
    ? ((await parentsRes.json()) as GbifSpeciesRecord[])
    : [];

  const chain: GbifSpeciesRecord[] =
    parents.length > 0
      ? [...parents, detail]
      : [
          ...(suggestion.kingdom
            ? [{ key: -1, scientificName: suggestion.kingdom, canonicalName: suggestion.kingdom, rank: 'KINGDOM' }]
            : []),
          ...(suggestion.phylum
            ? [{ key: -2, scientificName: suggestion.phylum, canonicalName: suggestion.phylum, rank: 'PHYLUM' }]
            : []),
          ...(suggestion.class
            ? [{ key: -3, scientificName: suggestion.class, canonicalName: suggestion.class, rank: 'CLASS' }]
            : []),
          ...(suggestion.order
            ? [{ key: -4, scientificName: suggestion.order, canonicalName: suggestion.order, rank: 'ORDER' }]
            : []),
          ...(suggestion.family
            ? [{ key: -5, scientificName: suggestion.family, canonicalName: suggestion.family, rank: 'FAMILY' }]
            : []),
          ...(suggestion.genus && suggestion.canonicalName !== suggestion.genus
            ? [{ key: -6, scientificName: suggestion.genus, canonicalName: suggestion.genus, rank: 'GENUS' }]
            : []),
          detail,
        ];
  const lineageGroup = inferLineageGroup(detail);

  // Find deepest ancestor already present in our local tree
  let anchorIndex = -1;
  let anchorId: string = lineageGroup === 'bacteria'
    ? 'bacteria'
    : lineageGroup === 'archaea'
      ? 'archaea'
      : 'eukarya';

  for (let i = chain.length - 1; i >= 0; i--) {
    const candidate = chain[i].canonicalName || chain[i].scientificName;
    const match = findLocalAnchor(candidate);
    if (match) {
      anchorIndex = i;
      anchorId = match.id;
      break;
    }
  }

  let currentParentId = anchorId;

  for (let i = anchorIndex + 1; i < chain.length; i++) {
    const item = chain[i];
    const name = (item.canonicalName || item.scientificName).trim();
    const nodeId = `gbif-${item.key}`;

    if (!organismService.getNodeById(nodeId)) {
      const isTarget = i === chain.length - 1;
      const nodeType = inferNodeType(item.rank);
      const rankLabel = formatRank(item.rank);

      const refs: EvolutionaryNodeData['references'] = [
        {
          title: `${name} — GBIF Backbone Taxonomy`,
          source: 'Global Biodiversity Information Facility (GBIF)',
          url: `https://www.gbif.org/species/${item.key}`,
        },
      ];
      if (isTarget && otolUrl) {
        refs.push({
          title: `${name} — Open Tree of Life`,
          source: 'Open Tree of Life',
          url: otolUrl,
        });
      }

      organismService.registerDynamicNode({
        id: nodeId,
        name,
        scientificName: name,
        commonName: item.vernacularName,
        rank: rankLabel,
        nodeType,
        lineageGroup,
        description: `${name} (${rankLabel}) fetched live from the GBIF Backbone Taxonomy.`,
        parentIds: [currentParentId],
        childIds: [],
        evolutionarySignificance: `Live-fetched taxon positioned under ${
          organismService.getNodeById(currentParentId)?.name ?? currentParentId
        } via GBIF classification.`,
        characteristics: [
          `GBIF Taxon Key: ${item.key}`,
          `Taxonomic Rank: ${rankLabel}`,
          ...(item.vernacularName ? [`Vernacular Name: ${item.vernacularName}`] : []),
        ],
        references: refs,
        isExtinct: Boolean(item.extinct),
        isLiveApiNode: true,
        gbifKey: item.key,
      });
    }

    currentParentId = nodeId;
  }

  // If the target taxon is a higher rank (e.g. Genus, Family, Order), also load its immediate descendants so its branch is built!
  const targetNode = organismService.getNodeById(currentParentId);
  if (targetNode && targetNode.nodeType !== 'species') {
    await fetchLiveChildren(currentParentId, 12);
  }

  return currentParentId;
}

export async function fetchLiveChildren(
  parentId: string,
  limit = 15
): Promise<number> {
  const parent = organismService.getNodeById(parentId);
  if (!parent) return 0;

  let gbifKey = parent.gbifKey;
  if (!gbifKey) {
    const cleanName = parent.scientificName.replace(/\s*\([^)]*\)/g, '').trim();
    const matchRes = await fetch(
      `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(cleanName)}`
    );
    if (!matchRes.ok) return 0;
    const matchData = (await matchRes.json()) as { usageKey?: number };
    gbifKey = matchData.usageKey;
  }

  if (!gbifKey) return 0;

  const res = await fetch(
    `https://api.gbif.org/v1/species/${gbifKey}/children?limit=${limit}`
  );
  if (!res.ok) return 0;

  const data = (await res.json()) as { results?: GbifSpeciesRecord[] };
  const children = data.results ?? [];
  let added = 0;

  for (const child of children) {
    const name = (child.canonicalName || child.scientificName || '').trim();
    if (!name) continue;
    const existing = findLocalAnchor(name);
    if (existing) continue;

    const nodeId = `gbif-${child.key}`;
    if (organismService.getNodeById(nodeId)) continue;

    organismService.registerDynamicNode({
      id: nodeId,
      name,
      scientificName: name,
      commonName: child.vernacularName,
      rank: formatRank(child.rank),
      nodeType: inferNodeType(child.rank),
      lineageGroup: parent.lineageGroup,
      description: `${name} (${formatRank(
        child.rank
      )}) fetched live from GBIF as a descendant of ${parent.name}.`,
      parentIds: [parentId],
      childIds: [],
      evolutionarySignificance: `Live-fetched descendant within ${parent.name}.`,
      characteristics: [
        `GBIF Taxon Key: ${child.key}`,
        `Taxonomic Rank: ${formatRank(child.rank)}`,
      ],
      references: [
        {
          title: `${name} — GBIF Backbone Taxonomy`,
          source: 'Global Biodiversity Information Facility (GBIF)',
          url: `https://www.gbif.org/species/${child.key}`,
        },
      ],
      isExtinct: Boolean(child.extinct),
      isLiveApiNode: true,
      gbifKey: child.key,
    });
    added++;
  }

  return added;
}
