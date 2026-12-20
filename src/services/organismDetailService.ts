import { organismService } from './organismService';
import { translateTextRaw, type SupportedLanguage } from './translationService';

export interface TaxonClassificationRow {
  rank: string;
  name: string;
}

export interface OrganismFullProfile {
  englishName: string;
  scientificName: string;
  rank: string;
  kingdom?: string;
  imageUrl?: string;
  summary: string;
  iucnStatus?: string;
  weight: string | null;
  sizeLength: string | null;
  lifespan: string | null;
  ecologicalRole: string | null;
  dietClassification: string | null;
  dietDetails: string | null;
  climateConditions: string | null;
  habitatType: string | null;
  geographicDistribution: string | null;
  geographicList: string[];
  activityPattern: string | null;
  socialStructure: string | null;
  reproduction: string | null;
  notableAdaptations: string | null;
  growthHabit: string | null;
  floweringFruiting: string | null;
  usesEcology: string | null;
  taxonomy: TaxonClassificationRow[];
  links: {
    gbif?: string;
    wikipedia?: string;
    iucn: string;
    otol?: string;
  };
}

const CACHE_PREFIX = 'cladistics_profile_v3:';

const IUCN_QID_MAP: Record<string, string> = {
  Q211005: 'Least Concern',
  Q719675: 'Near Threatened',
  Q278113: 'Vulnerable',
  Q11394: 'Endangered',
  Q219127: 'Critically Endangered',
  Q239509: 'Extinct in the Wild',
  Q237350: 'Extinct',
  Q3245245: 'Data Deficient',
};

// Wikidata QIDs indicating birth/juvenile/neonate qualifiers to exclude from adult mass
const NON_ADULT_QUALIFIER_QIDS = new Set([
  'Q14819852', // birth
  'Q576110', // neonate
  'Q7569', // child / juvenile
  'Q159719',
]);

function toTitleCase(input?: string): string {
  if (!input) return '';
  return input
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function cleanScientificName(name: string): string {
  return name.replace(/\s*\([^)]*\)/g, '').trim();
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

function parseWikipediaSections(extract: string): Record<string, string> {
  const sections: Record<string, string> = { intro: '' };
  const lines = extract.split('\n');
  let current = 'intro';

  for (const line of lines) {
    const headingMatch = line.match(/^={2,3}\s*(.+?)\s*={2,3}$/);
    if (headingMatch) {
      current = headingMatch[1].toLowerCase();
      if (!sections[current]) sections[current] = '';
    } else if (line.trim()) {
      sections[current] = sections[current]
        ? `${sections[current]} ${line.trim()}`
        : line.trim();
    }
  }
  return sections;
}

function findSectionText(
  sections: Record<string, string>,
  keywords: string[]
): string {
  const matched: string[] = [];
  for (const [key, val] of Object.entries(sections)) {
    if (keywords.some((kw) => key.includes(kw))) {
      matched.push(val);
    }
  }
  return matched.join(' ');
}

function extractQuantityClaim(
  claims: Record<string, unknown[]> | undefined,
  prop: string,
  unitFallback: string,
  filterOutliers = false
): string | null {
  const arr = claims?.[prop] as
    | Array<{
        mainsnak?: { datavalue?: { value?: { amount?: string; unit?: string } } };
        qualifiers?: Record<
          string,
          Array<{ datavalue?: { value?: { id?: string } } }>
        >;
      }>
    | undefined;
  if (!arr || arr.length === 0) return null;

  const amounts: number[] = [];
  let unit = unitFallback;

  for (const item of arr) {
    // Skip claims with birth/neonate/juvenile qualifiers
    const qValues = Object.values(item.qualifiers ?? {}).flat();
    const isNonAdult = qValues.some((q) =>
      NON_ADULT_QUALIFIER_QIDS.has(q.datavalue?.value?.id ?? '')
    );
    if (isNonAdult) continue;

    const val = item.mainsnak?.datavalue?.value;
    if (!val?.amount) continue;
    let num = Math.abs(parseFloat(val.amount));
    if (!Number.isFinite(num) || num === 0) continue;

    if (val.unit?.includes('Q11570')) unit = 'kg';
    else if (val.unit?.includes('Q41803')) {
      // Convert grams to kg if >= 1000g
      if (num >= 1000) {
        num = Math.round((num / 1000) * 10) / 10;
        unit = 'kg';
      } else {
        unit = 'g';
      }
    } else if (val.unit?.includes('Q11573')) unit = 'm';
    else if (val.unit?.includes('Q174728')) unit = 'cm';
    else if (val.unit?.includes('Q577')) unit = 'years';
    else if (val.unit?.includes('Q573')) unit = 'days';

    amounts.push(num);
  }

  if (amounts.length === 0) return null;

  // Filter out likely birth-weight outliers (< 10% of max when max > 10)
  const maxVal = Math.max(...amounts);
  const filtered =
    filterOutliers && maxVal > 10
      ? amounts.filter((a) => a >= maxVal * 0.12)
      : amounts;

  const finalNums = filtered.length > 0 ? filtered : amounts;
  const min = Math.min(...finalNums);
  const max = Math.max(...finalNums);
  return min === max ? `${min} ${unit}` : `${min}–${max} ${unit}`;
}

function extractEntityIds(
  claims: Record<string, unknown[]> | undefined,
  prop: string
): string[] {
  const arr = claims?.[prop] as
    | Array<{ mainsnak?: { datavalue?: { value?: { id?: string } } } }>
    | undefined;
  if (!arr) return [];
  return arr
    .map((c) => c.mainsnak?.datavalue?.value?.id)
    .filter((id): id is string => Boolean(id));
}

async function resolveWikidataLabels(
  ids: string[],
  signal?: AbortSignal
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(ids)).slice(0, 30);
  if (unique.length === 0) return {};

  try {
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${unique.join(
      '|'
    )}&props=labels&languages=en&format=json&origin=*`;
    const res = await fetch(url, { signal });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      entities?: Record<string, { labels?: { en?: { value?: string } } }>;
    };
    const out: Record<string, string> = {};
    for (const [id, ent] of Object.entries(data.entities ?? {})) {
      const label = ent.labels?.en?.value;
      if (label) out[id] = toTitleCase(label);
    }
    return out;
  } catch {
    return {};
  }
}

function extractFromArticle(sections: Record<string, string>) {
  const descText =
    findSectionText(sections, ['characteristic', 'description', 'appearance', 'size', 'anatomy', 'morphology']) ||
    sections.intro ||
    '';
  const dietText =
    findSectionText(sections, ['diet', 'hunting', 'feeding', 'food', 'nutrition']) ||
    findSectionText(sections, ['ecology', 'behavio']) ||
    sections.intro ||
    '';
  const habitatText =
    findSectionText(sections, ['distribution', 'habitat', 'range', 'ecology']) ||
    sections.intro ||
    '';
  const behaviorText =
    findSectionText(sections, ['behavio', 'ecology', 'social']) ||
    sections.intro ||
    '';
  const reproText =
    findSectionText(sections, ['reproduc', 'breeding', 'life cycle', 'lifespan']) ||
    behaviorText;

  const fullText = Object.values(sections).join(' ');
  const fullLower = fullText.toLowerCase();

  // Weight from article (excluding birth/cub/calf/neonate sentences)
  let weight: string | null = null;
  for (const sent of splitSentences(descText)) {
    const sl = sent.toLowerCase();
    if (/birth|newborn|neonate|cub|calf|pup|hatchling|infant/.test(sl)) continue;
    if (/weigh|weight|mass|heavy|kg|kilogram|pound|lb/.test(sl)) {
      const m = sent.match(
        /(\d+(?:[.,]\d+)?(?:\s*(?:to|–|-)\s*\d+(?:[.,]\d+)?)?\s*(?:kg|kilograms?|g|grams?|tonnes?|tons?|lb|pounds?))/i
      );
      if (m) {
        weight = m[1].replace(/\s+to\s+/i, '–');
        break;
      }
    }
  }

  // Size / Length from article
  let sizeLength: string | null = null;
  for (const sent of splitSentences(descText)) {
    const sl = sent.toLowerCase();
    if (/birth|newborn|cub|calf|pup|egg/.test(sl)) continue;
    if (/length|long|tall|height|wingspan|body|measure|reach/.test(sl)) {
      const m = sent.match(
        /(\d+(?:[.,]\d+)?(?:\s*(?:to|–|-)\s*\d+(?:[.,]\d+)?)?\s*(?:cm|centimetres?|centimeters?|mm|m|metres?|meters?|ft|feet|in|inches))/i
      );
      if (m) {
        sizeLength = m[1].replace(/\s+to\s+/i, '–');
        break;
      }
    }
  }

  // Lifespan from article
  let lifespan: string | null = null;
  for (const sent of splitSentences(`${reproText} ${behaviorText} ${sections.intro}`)) {
    const m = sent.match(
      /(?:lifespan|life span|longevity|live(?:s|d)?(?:\s+up\s+to|\s+for|\s+about|\s+around)?)\s+(?:is\s+|of\s+|about\s+)?(\d+(?:\s*(?:to|–|-)\s*\d+)?\s*(?:years?|months?|days?))/i
    );
    if (m) {
      lifespan = m[1].replace(/\s+to\s+/i, '–');
      break;
    }
  }

  // Diet classification
  let dietClassification: string | null = null;
  const dietLower = dietText.toLowerCase();
  if (dietLower.includes('obligate carnivore')) dietClassification = 'Obligate Carnivore';
  else if (dietLower.includes('carnivor') || fullLower.includes('carnivor')) dietClassification = 'Carnivore';
  else if (dietLower.includes('omnivor') || fullLower.includes('omnivor')) dietClassification = 'Omnivore';
  else if (dietLower.includes('herbivor') || fullLower.includes('herbivor')) dietClassification = 'Herbivore';
  else if (dietLower.includes('insectivor') || fullLower.includes('insectivor')) dietClassification = 'Insectivore';
  else if (dietLower.includes('frugivor')) dietClassification = 'Frugivore';
  else if (fullLower.includes('photosynthe') || fullLower.includes('autotroph')) {
    dietClassification = 'Photosynthetic Autotroph';
  } else if (fullLower.includes('filter feed')) {
    dietClassification = 'Filter Feeder';
  } else if (/preys? on|hunts?\s+/i.test(dietLower)) {
    dietClassification = 'Carnivore / Predator';
  }

  // Ecological role
  let ecologicalRole: string | null = null;
  if (fullLower.includes('apex predator')) ecologicalRole = 'Apex Predator';
  else if (dietClassification?.includes('Carnivore') || /predator/i.test(fullLower)) {
    ecologicalRole = 'Predator';
  } else if (dietClassification === 'Omnivore') ecologicalRole = 'Omnivore';
  else if (dietClassification === 'Herbivore') ecologicalRole = 'Herbivore / Primary Consumer';
  else if (dietClassification === 'Photosynthetic Autotroph') ecologicalRole = 'Primary Producer';
  else if (/decomposer|saprotroph/i.test(fullLower)) ecologicalRole = 'Decomposer';
  else if (dietClassification === 'Filter Feeder') ecologicalRole = 'Filter Feeder';

  // Diet details
  const dietSentences = splitSentences(dietText).filter((s) =>
    /diet|feed|prey|hunt|eat|consume|forage|graze|photosynthe/i.test(s)
  );
  const dietDetails =
    dietSentences.length > 0 ? dietSentences.slice(0, 2).join(' ') : null;

  // Habitat & Climate
  const habitatSentences = splitSentences(habitatText).filter((s) =>
    /habitat|forest|grassland|savanna|wetland|desert|marine|ocean|river|tundra|jungle|woodland|mountain|reef/i.test(
      s
    )
  );
  const habitatType =
    habitatSentences.length > 0 ? habitatSentences.slice(0, 2).join(' ') : null;

  const climateSentences = splitSentences(habitatText).filter((s) =>
    /climate|tropical|subtropical|temperate|arid|arctic|alpine|boreal|humid|temperature|°c|rainfall|monsoon|cold|warm/i.test(
      s
    )
  );
  const climateConditions =
    climateSentences.length > 0 ? climateSentences.slice(0, 2).join(' ') : null;

  const geoSentences = splitSentences(habitatText).filter((s) =>
    /native to|found in|ranges? from|distributed|endemic|africa|asia|europe|america|australia|oceania|india|china|antarctica|pacific|atlantic/i.test(
      s
    )
  );
  const geographicDistribution =
    geoSentences.length > 0 ? geoSentences.slice(0, 2).join(' ') : null;

  // Activity pattern
  let activityPattern: string | null = null;
  if (fullLower.includes('nocturnal') && fullLower.includes('diurnal')) {
    activityPattern = 'Diurnal & Nocturnal';
  } else if (fullLower.includes('crepuscular')) {
    activityPattern = 'Crepuscular (Dawn & Dusk)';
  } else if (fullLower.includes('nocturnal')) {
    activityPattern = 'Nocturnal';
  } else if (fullLower.includes('diurnal')) {
    activityPattern = 'Diurnal';
  }

  // Social structure
  let socialStructure: string | null = null;
  if (fullLower.includes('solitary')) socialStructure = 'Solitary';
  else if (fullLower.includes('eusocial')) socialStructure = 'Eusocial Colony';
  else if (/\bpack\b|\bpacks\b/.test(fullLower)) socialStructure = 'Social (Packs)';
  else if (/\bherd\b|\bherds\b/.test(fullLower)) socialStructure = 'Social (Herds)';
  else if (/\btroop\b|\btroops\b/.test(fullLower)) socialStructure = 'Social (Troops)';
  else if (/\bcolony\b|\bcolonies\b/.test(fullLower)) socialStructure = 'Colonial';
  else if (/\bmonogamous\b/.test(fullLower)) socialStructure = 'Monogamous Pairs';

  // Reproduction
  const reproSentences = splitSentences(reproText).filter((s) =>
    /gestation|incubat|breed|mate|mating|offspring|litter|clutch|egg|spawn|reproduc/i.test(
      s
    )
  );
  const reproduction =
    reproSentences.length > 0 ? reproSentences.slice(0, 2).join(' ') : null;

  // Notable adaptations
  const adaptSentences = splitSentences(descText).filter((s) =>
    /adapt|distinctive|camouflage|stripe|claw|fang|venom|echolocat|feather|shell|photosynthe|bioluminesc|bipedal/i.test(
      s
    )
  );
  const notableAdaptations =
    adaptSentences.length > 0 ? adaptSentences.slice(0, 2).join(' ') : null;

  // Botanical / mycological traits (for Plantae / Fungi)
  const usesText = findSectionText(sections, ['use', 'cultivat', 'horticult', 'econom', 'medic']);
  let growthHabit: string | null = null;
  if (/\bannual\b/.test(fullLower)) growthHabit = 'Annual';
  else if (/\bperennial\b/.test(fullLower)) growthHabit = 'Perennial';
  else if (/\bbiennial\b/.test(fullLower)) growthHabit = 'Biennial';
  if (/\bshrub\b/.test(fullLower)) growthHabit = growthHabit ? `${growthHabit} Shrub` : 'Shrub';
  else if (/\btree\b/.test(fullLower)) growthHabit = growthHabit ? `${growthHabit} Tree` : 'Tree';
  else if (/\bherbaceous\b/.test(fullLower)) growthHabit = growthHabit ? `${growthHabit} Herb` : 'Herbaceous';

  const flowerSentences = splitSentences(`${descText} ${reproText}`).filter((s) =>
    /flower|bloom|petal|fruit|seed|spore|cone|pollinat/i.test(s)
  );
  const floweringFruiting =
    flowerSentences.length > 0 ? flowerSentences.slice(0, 2).join(' ') : null;

  const usesSentences = splitSentences(usesText).filter((s) =>
    /use|cultivat|ornamental|edible|medic|food|crop|timber|dyes?/i.test(s)
  );
  const usesEcology =
    usesSentences.length > 0 ? usesSentences.slice(0, 2).join(' ') : null;

  return {
    weight,
    sizeLength,
    lifespan,
    dietClassification,
    ecologicalRole,
    dietDetails,
    habitatType,
    climateConditions,
    geographicDistribution,
    activityPattern,
    socialStructure,
    reproduction,
    notableAdaptations,
    growthHabit,
    floweringFruiting,
    usesEcology,
  };
}

export async function fetchOrganismFullProfile(
  slug: string,
  signal?: AbortSignal
): Promise<OrganismFullProfile> {
  const decoded = decodeURIComponent(slug).trim();
  const cacheKey = `${CACHE_PREFIX}${decoded.toLowerCase()}`;

  try {
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      return JSON.parse(cachedRaw) as OrganismFullProfile;
    }
  } catch {
    // Ignore storage read errors
  }

  const localNode =
    organismService.getNodeById(decoded) ??
    organismService.findNodeByName(decoded);

  const rawSciName = localNode?.scientificName ?? decoded;
  const queryName = cleanScientificName(rawSciName);

  const gbifMatchPromise = (async () => {
    try {
      if (localNode?.gbifKey) {
        const res = await fetch(
          `https://api.gbif.org/v1/species/${localNode.gbifKey}`,
          { signal }
        );
        if (res.ok) return await res.json();
      }
      const res = await fetch(
        `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(queryName)}`,
        { signal }
      );
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  })();

  const wikiSummaryPromise = (async () => {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          queryName
        )}`,
        { signal }
      );
      if (!res.ok) return null;
      return (await res.json()) as {
        title?: string;
        extract?: string;
        thumbnail?: { source?: string };
        originalimage?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      };
    } catch {
      return null;
    }
  })();

  const wikiFullPromise = (async () => {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(
          queryName
        )}&redirects=1&format=json&origin=*`,
        { signal }
      );
      if (!res.ok) return '';
      const json = (await res.json()) as {
        query?: { pages?: Record<string, { extract?: string }> };
      };
      const firstPage = Object.values(json.query?.pages ?? {})[0];
      return firstPage?.extract ?? '';
    } catch {
      return '';
    }
  })();

  const otolPromise = (async () => {
    try {
      const res = await fetch('https://api.opentreeoflife.org/v3/tnrs/match_names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names: [queryName] }),
        signal,
      });
      if (!res.ok) return undefined;
      const data = (await res.json()) as {
        results?: Array<{ matches?: Array<{ taxon?: { ott_id?: number } }> }>;
      };
      const ottId = data.results?.[0]?.matches?.[0]?.taxon?.ott_id;
      return ottId
        ? `https://tree.opentreeoflife.org/opentree/argus/ottol@${ottId}`
        : undefined;
    } catch {
      return undefined;
    }
  })();

  const [gbifData, wikiSummary, wikiFullText, otolUrl] = await Promise.all([
    gbifMatchPromise,
    wikiSummaryPromise,
    wikiFullPromise,
    otolPromise,
  ]);

  const gbifKey: number | undefined =
    localNode?.gbifKey ?? gbifData?.usageKey ?? gbifData?.key;

  const wikiTitle = wikiSummary?.title ?? queryName;
  let claims: Record<string, unknown[]> | undefined;
  try {
    const wdRes = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&sites=enwiki&titles=${encodeURIComponent(
        wikiTitle
      )}&props=claims&format=json&origin=*`,
      { signal }
    );
    if (wdRes.ok) {
      const wdJson = (await wdRes.json()) as {
        entities?: Record<string, { claims?: Record<string, unknown[]> }>;
      };
      const firstEntity = Object.values(wdJson.entities ?? {})[0];
      claims = firstEntity?.claims;
    }
  } catch {
    claims = undefined;
  }

  const iucnIds = extractEntityIds(claims, 'P141');
  const habitatIds = extractEntityIds(claims, 'P2974');
  const dietIds = extractEntityIds(claims, 'P1034');
  const endemicIds = extractEntityIds(claims, 'P183');
  const distributionIds = extractEntityIds(claims, 'P9714');

  const labelMap = await resolveWikidataLabels(
    [...habitatIds, ...dietIds, ...endemicIds, ...distributionIds],
    signal
  );

  const taxonomy: TaxonClassificationRow[] = [];
  const rankFields: Array<[string, string | undefined]> = [
    ['Kingdom', gbifData?.kingdom],
    ['Phylum', gbifData?.phylum],
    ['Class', gbifData?.class],
    ['Order', gbifData?.order],
    ['Family', gbifData?.family],
    ['Genus', gbifData?.genus],
    ['Species', gbifData?.species],
  ];
  for (const [rank, name] of rankFields) {
    if (name) taxonomy.push({ rank, name });
  }

  const sections = wikiFullText ? parseWikipediaSections(wikiFullText) : { intro: '' };
  const parsed = extractFromArticle(sections);

  const summary =
    localNode?.description?.trim() ||
    wikiSummary?.extract?.trim() ||
    sections.intro.slice(0, 420) ||
    '';

  const iucnStatus =
    (iucnIds[0] ? IUCN_QID_MAP[iucnIds[0]] : undefined) ??
    (localNode?.isExtinct ? 'Extinct' : undefined);

  const wdWeight = extractQuantityClaim(claims, 'P2067', 'kg', true);
  const wdLength =
    extractQuantityClaim(claims, 'P2043', 'cm', true) ??
    extractQuantityClaim(claims, 'P2048', 'cm', true);
  const wdLifespan = extractQuantityClaim(claims, 'P2250', 'years');
  const wdGestation =
    extractQuantityClaim(claims, 'P3063', 'days') ??
    extractQuantityClaim(claims, 'P1604', 'days');

  const habitatLabels = habitatIds.map((id) => labelMap[id]).filter(Boolean);
  const dietLabels = dietIds.map((id) => labelMap[id]).filter(Boolean);
  const geoLabels = [...endemicIds, ...distributionIds]
    .map((id) => labelMap[id])
    .filter(Boolean);

  const englishName = toTitleCase(
    localNode?.commonName ??
      gbifData?.vernacularName ??
      wikiSummary?.title ??
      queryName
  );

  const kingdom: string | undefined = gbifData?.kingdom;
  const isPlantOrFungus =
    kingdom?.toLowerCase() === 'plantae' || kingdom?.toLowerCase() === 'fungi';

  // Deduplicate habitatType and climateConditions if identical
  const rawHabitat =
    parsed.habitatType ??
    (habitatLabels.length > 0 ? habitatLabels.join(', ') : null);
  const rawClimate = parsed.climateConditions;
  const deduplicatedClimate =
    rawClimate && rawHabitat && rawClimate.trim() === rawHabitat.trim()
      ? null
      : rawClimate;

  const profile: OrganismFullProfile = {
    englishName,
    scientificName: localNode?.scientificName ?? gbifData?.canonicalName ?? queryName,
    rank: localNode?.rank ?? toTitleCase(gbifData?.rank ?? 'Taxon'),
    kingdom,
    imageUrl: wikiSummary?.originalimage?.source ?? wikiSummary?.thumbnail?.source,
    summary,
    iucnStatus,
    weight: wdWeight ?? parsed.weight,
    sizeLength: wdLength ?? parsed.sizeLength,
    lifespan: wdLifespan ?? parsed.lifespan,
    ecologicalRole: isPlantOrFungus
      ? parsed.ecologicalRole === 'Primary Producer' || parsed.ecologicalRole === 'Decomposer'
        ? parsed.ecologicalRole
        : null
      : parsed.ecologicalRole,
    dietClassification: isPlantOrFungus ? null : parsed.dietClassification,
    dietDetails: isPlantOrFungus
      ? null
      : parsed.dietDetails ??
        (dietLabels.length > 0 ? `Recorded food sources: ${dietLabels.join(', ')}.` : null),
    climateConditions: deduplicatedClimate,
    habitatType: rawHabitat,
    geographicDistribution:
      geoLabels.length > 0 ? geoLabels.join(', ') : parsed.geographicDistribution,
    geographicList: geoLabels,
    activityPattern: isPlantOrFungus ? null : parsed.activityPattern,
    socialStructure: isPlantOrFungus ? null : parsed.socialStructure,
    reproduction:
      parsed.reproduction ??
      (wdGestation ? `Gestation / incubation period: ~${wdGestation}.` : null),
    notableAdaptations:
      localNode?.characteristics?.length
        ? localNode.characteristics.join('; ')
        : parsed.notableAdaptations,
    growthHabit: isPlantOrFungus ? parsed.growthHabit : null,
    floweringFruiting: isPlantOrFungus ? parsed.floweringFruiting : null,
    usesEcology: isPlantOrFungus ? parsed.usesEcology : null,
    taxonomy,
    links: {
      gbif: gbifKey ? `https://www.gbif.org/species/${gbifKey}` : undefined,
      wikipedia:
        wikiSummary?.content_urls?.desktop?.page ??
        `https://en.wikipedia.org/wiki/${encodeURIComponent(queryName)}`,
      iucn: `https://www.iucnredlist.org/search?query=${encodeURIComponent(queryName)}`,
      otol: otolUrl,
    },
  };

  try {
    localStorage.setItem(cacheKey, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }

  return profile;
}

async function translateNullable(
  val: string | null,
  lang: Exclude<SupportedLanguage, 'en'>,
  signal?: AbortSignal
): Promise<string | null> {
  if (!val) return null;
  return translateTextRaw(val, lang, signal);
}

export async function translateFullProfile(
  profile: OrganismFullProfile,
  lang: SupportedLanguage,
  signal?: AbortSignal
): Promise<OrganismFullProfile> {
  if (lang === 'en') return profile;

  const [
    englishName,
    summary,
    ecologicalRole,
    dietClassification,
    dietDetails,
    climateConditions,
    habitatType,
    geographicDistribution,
    activityPattern,
    socialStructure,
    reproduction,
    notableAdaptations,
    growthHabit,
    floweringFruiting,
    usesEcology,
  ] = await Promise.all([
    translateTextRaw(profile.englishName, lang, signal),
    translateTextRaw(profile.summary, lang, signal),
    translateNullable(profile.ecologicalRole, lang, signal),
    translateNullable(profile.dietClassification, lang, signal),
    translateNullable(profile.dietDetails, lang, signal),
    translateNullable(profile.climateConditions, lang, signal),
    translateNullable(profile.habitatType, lang, signal),
    translateNullable(profile.geographicDistribution, lang, signal),
    translateNullable(profile.activityPattern, lang, signal),
    translateNullable(profile.socialStructure, lang, signal),
    translateNullable(profile.reproduction, lang, signal),
    translateNullable(profile.notableAdaptations, lang, signal),
    translateNullable(profile.growthHabit, lang, signal),
    translateNullable(profile.floweringFruiting, lang, signal),
    translateNullable(profile.usesEcology, lang, signal),
  ]);

  return {
    ...profile,
    englishName,
    summary,
    ecologicalRole,
    dietClassification,
    dietDetails,
    climateConditions,
    habitatType,
    geographicDistribution,
    activityPattern,
    socialStructure,
    reproduction,
    notableAdaptations,
    growthHabit,
    floweringFruiting,
    usesEcology,
  };
}
