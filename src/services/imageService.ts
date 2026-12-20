import type { EvolutionaryNodeData } from '../types/organism.types';

export interface OrganismImageResult {
  thumbnailUrl: string;
  originalUrl: string;
  pageUrl: string;
  sourceLabel: string;
  extract?: string;
}

const imageCache = new Map<string, OrganismImageResult | null>();
const summaryCache = new Map<string, string | null>();

const SPECIAL_TITLES: Record<string, string> = {
  luca: 'Last universal common ancestor',
  denisovans: 'Denisovan',
  'hodarchaeum-lineage': 'Asgard (archaea)',
  sar: 'SAR supergroup',
  plantae: 'Viridiplantae',
  animalia: 'Animal',
  euryarchaeota: 'Euryarchaeota',
  thermoproteota: 'Thermoproteota',
  nitrososphaeria: 'Nitrososphaerota',
  dpann: 'DPANN',
  holomycota: 'Holomycota',
  urodela: 'Salamander',
  eutheria: 'Eutheria',
  cetartiodactyla: 'Even-toed ungulate',
  tunicata: 'Tunicate',
  osteichthyes: 'Osteichthyes',
  spiralia: 'Spiralia',
};

function getWikiTitle(organism: EvolutionaryNodeData): string {
  if (SPECIAL_TITLES[organism.id]) {
    return SPECIAL_TITLES[organism.id];
  }
  // Strip parenthetical aliases like "Pseudomonadota (Proteobacteria)"
  return organism.scientificName.replace(/\s*\([^)]*\)/g, '').trim();
}

export async function fetchOrganismImage(
  organism: EvolutionaryNodeData,
  signal?: AbortSignal
): Promise<OrganismImageResult | null> {
  if (organism.image) {
    return {
      thumbnailUrl: organism.image,
      originalUrl: organism.image,
      pageUrl: organism.image,
      sourceLabel: 'Dataset Image',
    };
  }

  if (imageCache.has(organism.id)) {
    return imageCache.get(organism.id) ?? null;
  }

  const title = getWikiTitle(organism);
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      imageCache.set(organism.id, null);
      return null;
    }

    const data = (await res.json()) as {
      extract?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    };

    if (data.extract) {
      summaryCache.set(organism.id, data.extract);
    }

    const thumb = data.thumbnail?.source;
    const orig = data.originalimage?.source ?? thumb;
    if (!thumb || !orig) {
      imageCache.set(organism.id, null);
      return null;
    }

    const result: OrganismImageResult = {
      thumbnailUrl: thumb,
      originalUrl: orig,
      pageUrl:
        data.content_urls?.desktop?.page ??
        `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      sourceLabel: 'Wikimedia Commons / Wikipedia',
      extract: data.extract,
    };

    imageCache.set(organism.id, result);
    return result;
  } catch {
    return null;
  }
}

export async function fetchWikipediaSummary(
  organism: EvolutionaryNodeData,
  signal?: AbortSignal
): Promise<string | null> {
  if (summaryCache.has(organism.id)) {
    return summaryCache.get(organism.id) ?? null;
  }

  const title = getWikiTitle(organism);
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      summaryCache.set(organism.id, null);
      return null;
    }
    const data = (await res.json()) as { extract?: string };
    const extract = data.extract?.trim() || null;
    summaryCache.set(organism.id, extract);
    return extract;
  } catch {
    return null;
  }
}
