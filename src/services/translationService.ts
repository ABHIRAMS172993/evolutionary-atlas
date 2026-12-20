import type { EvolutionaryNodeData } from '../types/organism.types';

export type SupportedLanguage = 'en' | 'ml' | 'ta' | 'kn' | 'hi';

export const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];

export const UI_LABELS: Record<
  SupportedLanguage,
  {
    profileTitle: string;
    overview: string;
    significance: string;
    characteristics: string;
    parentLineage: string;
    descendants: string;
    symbiotic: string;
    relatedGroups: string;
    references: string;
    traceAncestry: string;
    compare: string;
  }
> = {
  en: {
    profileTitle: 'Clade & Organism Profile',
    overview: 'Overview',
    significance: 'Evolutionary Significance',
    characteristics: 'Known Characteristics',
    parentLineage: 'Parent Lineage',
    descendants: 'Immediate Descendants',
    symbiotic: 'Endosymbiotic / Reticulate Links',
    relatedGroups: 'Sister / Related Groups',
    references: 'Scientific References',
    traceAncestry: 'Trace Ancestry',
    compare: 'Compare',
  },
  ml: {
    profileTitle: 'ക്ലേഡ് & ജീവി വിവരങ്ങൾ',
    overview: 'വിവരണം',
    significance: 'പരിണാമ പ്രാധാന്യം',
    characteristics: 'പ്രധാന സവിശേഷതകൾ',
    parentLineage: 'മാതൃ വംശപരമ്പര',
    descendants: 'നേരിട്ടുള്ള പിൻഗാമികൾ',
    symbiotic: 'സഹജീവി ബന്ധങ്ങൾ',
    relatedGroups: 'ബന്ധപ്പെട്ട വിഭാഗങ്ങൾ',
    references: 'ശാസ്ത്രീയ അവലംബങ്ങൾ',
    traceAncestry: 'വംശാവലി പിന്തുടരുക',
    compare: 'താരതമ്യം',
  },
  ta: {
    profileTitle: 'கிளை & உயிரின விவரம்',
    overview: 'கண்ணோட்டம்',
    significance: 'பரிணாம முக்கியத்துவம்',
    characteristics: 'முக்கிய பண்புகள்',
    parentLineage: 'மூதாதையர் வரிசை',
    descendants: 'நேரடி வழித்தோன்றல்கள்',
    symbiotic: 'கூட்டுயிர் தொடர்புகள்',
    relatedGroups: 'தொடர்புடைய குழுக்கள்',
    references: 'அறிவியல் குறிப்புகள்',
    traceAncestry: 'மூதாதையரைத் தொடர்க',
    compare: 'ஒப்பிடு',
  },
  kn: {
    profileTitle: 'ಕ್ಲೇಡ್ ಮತ್ತು ಜೀವಿ ವಿವರ',
    overview: 'ಅವಲೋಕನ',
    significance: 'ವಿಕಸನೀಯ ಮಹತ್ವ',
    characteristics: 'ಪ್ರಮುಖ ಲಕ್ಷಣಗಳು',
    parentLineage: 'ಪೂರ್ವಜರ ವಂಶಾವಳಿ',
    descendants: 'ನೇರ ವಂಶಸ್ಥರು',
    symbiotic: 'ಸಹಜೀವಿ ಸಂಪರ್ಕಗಳು',
    relatedGroups: 'ಸಂಬಂಧಿತ ಗುಂಪುಗಳು',
    references: 'ವೈಜ್ಞಾನಿಕ ಉಲ್ಲೇಖಗಳು',
    traceAncestry: 'ವಂಶಾವಳಿ ಗುರುತಿಸಿ',
    compare: 'ಹೋಲಿಸಿ',
  },
  hi: {
    profileTitle: 'क्लेड और जीव विवरण',
    overview: 'अवलोकन',
    significance: 'विकासवादी महत्व',
    characteristics: 'प्रमुख विशेषताएँ',
    parentLineage: 'पैतृक वंश',
    descendants: 'सीधे वंशज',
    symbiotic: 'सहजीवी संबंध',
    relatedGroups: 'संबंधित समूह',
    references: 'वैज्ञानिक संदर्भ',
    traceAncestry: 'वंशावली खोजें',
    compare: 'तुलना करें',
  },
};

export interface TranslatedOrganismContent {
  commonName?: string;
  rank: string;
  description: string;
  evolutionarySignificance: string;
  characteristics: string[];
  ancestralNote?: string;
}

const translationCache = new Map<string, TranslatedOrganismContent>();

export async function translateTextRaw(
  text: string,
  targetLang: Exclude<SupportedLanguage, 'en'>,
  signal?: AbortSignal
): Promise<string> {
  if (!text.trim()) return text;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(
    text
  )}`;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Translation failed (${res.status})`);
  }
  const data = (await res.json()) as Array<Array<[string, string]>>;
  const segments = data?.[0];
  if (!Array.isArray(segments)) return text;
  return segments.map((s) => s[0]).join('');
}

export async function translateOrganism(
  organism: EvolutionaryNodeData,
  lang: SupportedLanguage,
  signal?: AbortSignal
): Promise<TranslatedOrganismContent> {
  if (lang === 'en') {
    return {
      commonName: organism.commonName,
      rank: organism.rank,
      description: organism.description,
      evolutionarySignificance: organism.evolutionarySignificance,
      characteristics: organism.characteristics,
      ancestralNote: organism.ancestralNote,
    };
  }

  const cacheKey = `${organism.id}:${lang}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  const [
    commonName,
    rank,
    description,
    evolutionarySignificance,
    ancestralNote,
    ...characteristics
  ] = await Promise.all([
    organism.commonName
      ? translateTextRaw(organism.commonName, lang, signal)
      : Promise.resolve(undefined),
    translateTextRaw(organism.rank, lang, signal),
    translateTextRaw(organism.description, lang, signal),
    translateTextRaw(organism.evolutionarySignificance, lang, signal),
    organism.ancestralNote
      ? translateTextRaw(organism.ancestralNote, lang, signal)
      : Promise.resolve(undefined),
    ...organism.characteristics.map((c) => translateTextRaw(c, lang, signal)),
  ]);

  const result: TranslatedOrganismContent = {
    commonName,
    rank,
    description,
    evolutionarySignificance,
    characteristics,
    ancestralNote,
  };

  translationCache.set(cacheKey, result);
  return result;
}
