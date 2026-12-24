// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ONLINE QURAN READER CLIENT (`src/lib/quranOnline.ts`)
// Fetches full 114-Surah Uthmani Arabic, English & Urdu translations,
// transliteration, and full-Surah audio recitation from AlQuran Cloud & Islamic
// Network CDN, with persistent last-read bookmarking & local Surah cache.
// ═════════════════════════════════════════════════════════════════════════════
import { netJson } from './netClient';

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface MergedAyah {
  numberInSurah: number;
  juz: number;
  ar: string;
  en: string;
  ur: string;
  tr: string;
}

export interface OnlineSurahData {
  surah: SurahSummary;
  enEdition: string;
  urEdition: string;
  ayahs: MergedAyah[];
  cachedAt: string;
}

export interface QuranOnlineState {
  lastSurah: number;
  lastAyah: number;
  enEdition: string;
  urEdition: string;
  reciter: string;
  showTr: boolean;
  arabicSize: number;
}

export const DEFAULT_QURAN_ONLINE_STATE: QuranOnlineState = {
  lastSurah: 1,
  lastAyah: 1,
  enEdition: 'en.sahih',
  urEdition: 'ur.jalandhry',
  reciter: 'ar.alafasy',
  showTr: true,
  arabicSize: 22,
};

export const QURAN_EN_EDITIONS = [
  { id: 'en.sahih', label: 'Saheeh International' },
  { id: 'en.yusufali', label: 'Abdullah Yusuf Ali' },
  { id: 'en.pickthall', label: 'Marmaduke Pickthall' },
] as const;

export const QURAN_UR_EDITIONS = [
  { id: 'ur.jalandhry', label: 'فتح محمد جالندھری (Jalandhry)' },
  { id: 'ur.junagarhi', label: 'محمد جوناگڑھی (Junagarhi)' },
] as const;

export const QURAN_RECITERS = [
  { id: 'ar.alafasy', label: 'Mishary Rashid Alafasy' },
  { id: 'ar.abdulbasitmurattal', label: 'Abdul Basit (Murattal)' },
  { id: 'ar.husary', label: 'Mahmoud Khalil Al-Husary' },
] as const;

export const QURAN_WEB_SOURCES = [
  { name: 'Quran.com', url: (s: number) => `https://quran.com/${s}`, desc: 'Tafsir, word-by-word & recitations' },
  { name: 'Tanzil.net', url: (s: number) => `https://tanzil.net/#${s}:1`, desc: 'Verified Uthmani & Urdu scripts' },
  { name: 'AlQuran.cloud', url: (s: number) => `https://alquran.cloud/surah/${s}`, desc: 'Open multi-edition Quran reader' },
] as const;

export const QUICK_SURAH_INDEX: SurahSummary[] = [
  { number: 1, name: 'سُورَةُ ٱلْفَاتِحَةِ', englishName: 'Al-Fatihah', englishNameTranslation: 'The Opener', numberOfAyahs: 7, revelationType: 'Meccan' },
  { number: 2, name: 'سُورَةُ البَقَرَةِ', englishName: 'Al-Baqarah', englishNameTranslation: 'The Cow', numberOfAyahs: 286, revelationType: 'Medinan' },
  { number: 18, name: 'سُورَةُ الكَهْفِ', englishName: 'Al-Kahf', englishNameTranslation: 'The Cave', numberOfAyahs: 110, revelationType: 'Meccan' },
  { number: 36, name: 'سُورَةُ يسٓ', englishName: 'Ya-Sin', englishNameTranslation: 'Yaseen', numberOfAyahs: 83, revelationType: 'Meccan' },
  { number: 55, name: 'سُورَةُ الرَّحْمَٰن', englishName: 'Ar-Rahman', englishNameTranslation: 'The Beneficent', numberOfAyahs: 78, revelationType: 'Medinan' },
  { number: 67, name: 'سُورَةُ المُلْكِ', englishName: 'Al-Mulk', englishNameTranslation: 'The Sovereignty', numberOfAyahs: 30, revelationType: 'Meccan' },
  { number: 93, name: 'سُورَةُ الضُّحَىٰ', englishName: 'Ad-Duha', englishNameTranslation: 'The Morning Hours', numberOfAyahs: 11, revelationType: 'Meccan' },
  { number: 94, name: 'سُورَةُ الشَّرْحِ', englishName: 'Ash-Sharh', englishNameTranslation: 'The Relief', numberOfAyahs: 8, revelationType: 'Meccan' },
  { number: 103, name: 'سُورَةُ العَصْرِ', englishName: 'Al-Asr', englishNameTranslation: 'The Declining Day', numberOfAyahs: 3, revelationType: 'Meccan' },
  { number: 108, name: 'سُورَةُ الكَوْثَرِ', englishName: 'Al-Kawthar', englishNameTranslation: 'The Abundance', numberOfAyahs: 3, revelationType: 'Meccan' },
  { number: 109, name: 'سُورَةُ الكَافِرُونَ', englishName: 'Al-Kafirun', englishNameTranslation: 'The Disbelievers', numberOfAyahs: 6, revelationType: 'Meccan' },
  { number: 110, name: 'سُورَةُ النَّصْرِ', englishName: 'An-Nasr', englishNameTranslation: 'The Divine Support', numberOfAyahs: 3, revelationType: 'Medinan' },
  { number: 112, name: 'سُورَةُ الإِخْلَاصِ', englishName: 'Al-Ikhlas', englishNameTranslation: 'The Sincerity', numberOfAyahs: 4, revelationType: 'Meccan' },
  { number: 113, name: 'سُورَةُ الفَلَقِ', englishName: 'Al-Falaq', englishNameTranslation: 'The Daybreak', numberOfAyahs: 5, revelationType: 'Meccan' },
  { number: 114, name: 'سُورَةُ النَّاسِ', englishName: 'An-Nas', englishNameTranslation: 'Mankind', numberOfAyahs: 6, revelationType: 'Meccan' },
];

const surahListCache: { data: SurahSummary[] | null } = { data: null };
const surahCache = new Map<string, OnlineSurahData>();

export function buildSurahAudioUrl(surahNumber: number, reciterId: string): string {
  const s = Math.min(114, Math.max(1, Math.trunc(surahNumber)));
  const rec = QURAN_RECITERS.some(r => r.id === reciterId) ? reciterId : 'ar.alafasy';
  return `https://cdn.islamic.network/quran/audio-surah/128/${encodeURIComponent(rec)}/${s}.mp3`;
}

export async function fetchAllSurahs(): Promise<{ ok: boolean; list: SurahSummary[]; error?: string }> {
  if (surahListCache.data?.length === 114) {
    return { ok: true, list: surahListCache.data };
  }
  const res = await netJson<{ code?: number; data?: SurahSummary[] }>({
    providerId: 'alquran-cloud',
    url: 'https://api.alquran.cloud/v1/surah',
    timeoutMs: 9000,
  });
  if (res.ok && Array.isArray(res.data?.data) && res.data.data.length === 114) {
    surahListCache.data = res.data.data;
    return { ok: true, list: res.data.data };
  }
  return {
    ok: false,
    list: QUICK_SURAH_INDEX,
    error: res.ok ? 'Could not parse Surah directory' : res.error.message,
  };
}

interface AlQuranEditionPayload {
  number?: number;
  name?: string;
  englishName?: string;
  englishNameTranslation?: string;
  numberOfAyahs?: number;
  revelationType?: string;
  edition?: { identifier?: string };
  ayahs?: { numberInSurah?: number; juz?: number; text?: string }[];
}

export async function fetchSurahWithTranslations(
  surahNumber: number,
  enEdition = 'en.sahih',
  urEdition = 'ur.jalandhry',
): Promise<{ ok: boolean; data?: OnlineSurahData; error?: string }> {
  const num = Math.min(114, Math.max(1, Math.trunc(surahNumber)));
  const enEd = QURAN_EN_EDITIONS.some(e => e.id === enEdition) ? enEdition : 'en.sahih';
  const urEd = QURAN_UR_EDITIONS.some(e => e.id === urEdition) ? urEdition : 'ur.jalandhry';
  const cacheKey = `${num}:${enEd}:${urEd}`;
  const cached = surahCache.get(cacheKey);
  if (cached) return { ok: true, data: cached };

  const editions = `quran-uthmani,${enEd},${urEd},en.transliteration`;
  const res = await netJson<{ code?: number; data?: AlQuranEditionPayload[] }>({
    providerId: 'alquran-cloud',
    url: `https://api.alquran.cloud/v1/surah/${num}/editions/${editions}`,
    timeoutMs: 12000,
  });
  if (!res.ok || !Array.isArray(res.data?.data) || res.data.data.length === 0) {
    return {
      ok: false,
      error: res.ok ? 'Surah response did not contain editions' : res.error.message,
    };
  }

  const payloads = res.data.data;
  const arEd = payloads.find(p => p.edition?.identifier === 'quran-uthmani') ?? payloads[0];
  const enObj = payloads.find(p => p.edition?.identifier === enEd) ?? payloads[1];
  const urObj = payloads.find(p => p.edition?.identifier === urEd) ?? payloads[2];
  const trObj = payloads.find(p => p.edition?.identifier === 'en.transliteration') ?? payloads[3];

  const arAyahs = arEd?.ayahs ?? [];
  if (!arAyahs.length) {
    return { ok: false, error: 'Arabic text missing in API response' };
  }

  const merged: MergedAyah[] = arAyahs.map((a, idx) => ({
    numberInSurah: a.numberInSurah ?? idx + 1,
    juz: a.juz ?? 1,
    ar: a.text ?? '',
    en: enObj?.ayahs?.[idx]?.text ?? '',
    ur: urObj?.ayahs?.[idx]?.text ?? '',
    tr: trObj?.ayahs?.[idx]?.text ?? '',
  }));

  const surah: SurahSummary = {
    number: arEd.number ?? num,
    name: arEd.name ?? `سورة ${num}`,
    englishName: arEd.englishName ?? `Surah ${num}`,
    englishNameTranslation: arEd.englishNameTranslation ?? '',
    numberOfAyahs: arEd.numberOfAyahs ?? merged.length,
    revelationType: arEd.revelationType ?? '',
  };

  const out: OnlineSurahData = {
    surah,
    enEdition: enEd,
    urEdition: urEd,
    ayahs: merged,
    cachedAt: new Date().toISOString(),
  };
  surahCache.set(cacheKey, out);
  return { ok: true, data: out };
}
