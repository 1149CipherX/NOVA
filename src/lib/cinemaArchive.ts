// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · OPEN CINEMA & PUBLIC DOMAIN TORRENT CLIENT (`src/lib/cinemaArchive.ts`)
// Streams & downloads legal Public Domain and Creative Commons feature films,
// animations, and documentaries from Internet Archive (`archive.org`), plus
// parses & inspects user-supplied `magnet:?xt=...` links and `.torrent` URLs.
// Zero pirated/copyrighted trackers or scrapers.
// ═════════════════════════════════════════════════════════════════════════════
import { netJson } from './netClient';

export type CinemaCollectionId =
  | 'all'
  | 'feature_films'
  | 'SciFi_Horror'
  | 'animationandcartoons'
  | 'classic_tv'
  | 'prelinger';

export interface OpenCinemaFilm {
  id: string;
  title: string;
  creator: string;
  year: string;
  collection: string;
  description: string;
  thumb: string;
  licenseNote: string;
}

export interface CinemaResolvedFiles {
  id: string;
  title: string;
  mp4Url: string | null;
  mp4Label: string | null;
  mp4SizeBytes: number;
  torrentUrl: string | null;
  magnetUrl: string | null;
  btih: string | null;
  runtime: string | null;
  allVideoUrls: { url: string; name: string; format: string; sizeBytes: number }[];
}

export interface ParsedMagnetInfo {
  ok: boolean;
  raw: string;
  kind: 'magnet' | 'torrent-url' | 'invalid';
  dn: string;
  btih: string;
  xl: number | null;
  trackers: string[];
  error?: string;
}

export const CURATED_PUBLIC_DOMAIN_FILMS: OpenCinemaFilm[] = [
  {
    id: 'night_of_the_living_dead',
    title: 'Night of the Living Dead (1968)',
    creator: 'George A. Romero',
    year: '1968',
    collection: 'feature_films',
    description: 'Landmark public-domain horror feature film preserved on Internet Archive.',
    thumb: 'https://archive.org/services/img/night_of_the_living_dead',
    licenseNote: 'Public Domain',
  },
  {
    id: 'his_girl_friday',
    title: 'His Girl Friday (1940)',
    creator: 'Howard Hawks · Cary Grant',
    year: '1940',
    collection: 'feature_films',
    description: 'Rapid-fire screwball comedy classic starring Cary Grant & Rosalind Russell.',
    thumb: 'https://archive.org/services/img/his_girl_friday',
    licenseNote: 'Public Domain',
  },
  {
    id: 'the_general_1926',
    title: 'The General (1926)',
    creator: 'Buster Keaton',
    year: '1926',
    collection: 'feature_films',
    description: 'Buster Keaton silent adventure masterpiece with real locomotive stunts.',
    thumb: 'https://archive.org/services/img/the_general_1926',
    licenseNote: 'Public Domain',
  },
  {
    id: 'nosferatu_1922',
    title: 'Nosferatu (1922)',
    creator: 'F. W. Murnau',
    year: '1922',
    collection: 'SciFi_Horror',
    description: 'Iconic German Expressionist gothic silent cinema landmark.',
    thumb: 'https://archive.org/services/img/nosferatu_1922',
    licenseNote: 'Public Domain',
  },
  {
    id: 'charade1963',
    title: 'Charade (1963)',
    creator: 'Stanley Donen · Audrey Hepburn',
    year: '1963',
    collection: 'feature_films',
    description: 'Paris mystery thriller starring Audrey Hepburn & Cary Grant.',
    thumb: 'https://archive.org/services/img/charade1963',
    licenseNote: 'Public Domain',
  },
  {
    id: 'steamboat_bill_jr',
    title: 'Steamboat Bill, Jr. (1928)',
    creator: 'Buster Keaton',
    year: '1928',
    collection: 'feature_films',
    description: 'Famous silent comedy featuring the falling-house facade stunt.',
    thumb: 'https://archive.org/services/img/steamboat_bill_jr',
    licenseNote: 'Public Domain',
  },
  {
    id: 'metropolis_1927',
    title: 'Metropolis (1927)',
    creator: 'Fritz Lang',
    year: '1927',
    collection: 'SciFi_Horror',
    description: 'Pioneering futuristic science-fiction silent classic.',
    thumb: 'https://archive.org/services/img/metropolis_1927',
    licenseNote: 'Public Domain',
  },
  {
    id: 'superman_1941_archive',
    title: 'Superman: The Mechanical Monsters (1941)',
    creator: 'Fleischer Studios',
    year: '1941',
    collection: 'animationandcartoons',
    description: 'Restored Technicolor Fleischer animated short film.',
    thumb: 'https://archive.org/services/img/superman_1941_archive',
    licenseNote: 'Public Domain',
  },
];

export async function searchArchiveCinema(
  rawQuery: string,
  collection: CinemaCollectionId = 'all',
): Promise<{ ok: boolean; films: OpenCinemaFilm[]; note: string | null }> {
  const q = rawQuery.trim();
  const collectionFilter =
    collection === 'all'
      ? '(collection:(feature_films OR SciFi_Horror OR animationandcartoons OR classic_tv OR prelinger))'
      : `collection:${collection}`;
  const queryExpr = q
    ? `${collectionFilter} AND mediatype:movies AND (${q.replace(/[()":]/g, ' ')})`
    : `${collectionFilter} AND mediatype:movies`;

  const url =
    `https://archive.org/advancedsearch.php?q=${encodeURIComponent(queryExpr)}` +
    '&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=year&fl[]=collection&fl[]=description' +
    '&sort[]=downloads+desc&rows=24&page=1&output=json';

  const res = await netJson<{
    response?: {
      docs?: {
        identifier?: string;
        title?: string;
        creator?: string | string[];
        year?: string | number;
        collection?: string | string[];
        description?: string | string[];
      }[];
    };
  }>({
    providerId: 'archive-org',
    url,
    timeoutMs: 11000,
  });

  if (!res.ok || !Array.isArray(res.data?.response?.docs)) {
    const lc = q.toLowerCase();
    const local = CURATED_PUBLIC_DOMAIN_FILMS.filter(f =>
      (!lc || `${f.title} ${f.creator} ${f.description}`.toLowerCase().includes(lc)) &&
      (collection === 'all' || f.collection === collection),
    );
    return {
      ok: false,
      films: local,
      note: res.ok
        ? 'No live Internet Archive results matched — showing built-in Public Domain catalog.'
        : `Offline or unreachable (${res.error.message}) — showing built-in Public Domain catalog.`,
    };
  }

  const films: OpenCinemaFilm[] = [];
  for (const doc of res.data.response.docs) {
    const id = typeof doc.identifier === 'string' ? doc.identifier.trim() : '';
    const title = typeof doc.title === 'string' ? doc.title.trim() : id;
    if (!id || !title) continue;
    const creator = Array.isArray(doc.creator) ? doc.creator.join(', ') : (doc.creator || 'Public Domain');
    const col = Array.isArray(doc.collection) ? (doc.collection[0] || 'movies') : (doc.collection || 'movies');
    const rawDesc = Array.isArray(doc.description) ? (doc.description[0] || '') : (doc.description || '');
    const cleanDesc = rawDesc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    films.push({
      id,
      title,
      creator: creator.slice(0, 72),
      year: doc.year ? String(doc.year) : '',
      collection: col,
      description: cleanDesc || 'Open Public Domain / Creative Commons film on Internet Archive.',
      thumb: `https://archive.org/services/img/${encodeURIComponent(id)}`,
      licenseNote: 'Internet Archive Open Media',
    });
  }

  return {
    ok: true,
    films: films.length ? films : CURATED_PUBLIC_DOMAIN_FILMS,
    note: films.length ? null : 'No direct matches — showing curated Public Domain classics.',
  };
}

export async function resolveArchiveFilmMedia(identifier: string, fallbackTitle = ''): Promise<CinemaResolvedFiles> {
  const cleanId = identifier.trim();
  const baseMeta: CinemaResolvedFiles = {
    id: cleanId,
    title: fallbackTitle || cleanId,
    mp4Url: null,
    mp4Label: null,
    mp4SizeBytes: 0,
    torrentUrl: `https://archive.org/download/${encodeURIComponent(cleanId)}/${encodeURIComponent(cleanId)}_archive.torrent`,
    magnetUrl: null,
    btih: null,
    runtime: null,
    allVideoUrls: [],
  };
  if (!cleanId) return baseMeta;

  const res = await netJson<{
    metadata?: { title?: string; runtime?: string };
    files?: { name?: string; format?: string; size?: string; btih?: string }[];
  }>({
    providerId: 'archive-org',
    url: `https://archive.org/metadata/${encodeURIComponent(cleanId)}`,
    timeoutMs: 11000,
  });

  if (!res.ok || !Array.isArray(res.data?.files)) {
    return baseMeta;
  }

  const title = typeof res.data.metadata?.title === 'string' ? res.data.metadata.title : (fallbackTitle || cleanId);
  const runtime = typeof res.data.metadata?.runtime === 'string' ? res.data.metadata.runtime : null;
  let torrentFileName: string | null = null;
  let btih: string | null = null;
  const videos: { url: string; name: string; format: string; sizeBytes: number }[] = [];

  for (const f of res.data.files) {
    const name = typeof f.name === 'string' ? f.name : '';
    const format = typeof f.format === 'string' ? f.format : '';
    const sz = Number(f.size || 0) || 0;
    if (!name) continue;
    if (!btih && typeof f.btih === 'string' && /^[a-fA-F0-9]{40}$/.test(f.btih)) {
      btih = f.btih.toLowerCase();
    }
    if (name.endsWith('.torrent') || format === 'Archive BitTorrent') {
      torrentFileName = name;
    }
    if (/\.(mp4|webm|ogv|m4v|mkv)$/i.test(name) && !name.startsWith('__ia_thumb')) {
      videos.push({
        url: `https://archive.org/download/${encodeURIComponent(cleanId)}/${name.split('/').map(encodeURIComponent).join('/')}`,
        name,
        format: format || name.split('.').pop()?.toUpperCase() || 'MP4',
        sizeBytes: sz,
      });
    }
  }

  videos.sort((a, b) => {
    const aMp4 = a.name.toLowerCase().endsWith('.mp4') ? 1 : 0;
    const bMp4 = b.name.toLowerCase().endsWith('.mp4') ? 1 : 0;
    if (aMp4 !== bMp4) return bMp4 - aMp4;
    // Prefer reasonable web-streamable MP4 <= 250 MB when multiple exist
    const aReasonable = a.sizeBytes > 0 && a.sizeBytes <= 260 * 1024 * 1024 ? 1 : 0;
    const bReasonable = b.sizeBytes > 0 && b.sizeBytes <= 260 * 1024 * 1024 ? 1 : 0;
    if (aReasonable !== bReasonable) return bReasonable - aReasonable;
    return b.sizeBytes - a.sizeBytes;
  });

  const best = videos[0] ?? null;
  const torrentUrl = torrentFileName
    ? `https://archive.org/download/${encodeURIComponent(cleanId)}/${torrentFileName.split('/').map(encodeURIComponent).join('/')}`
    : baseMeta.torrentUrl;

  const magnetUrl = btih
    ? `magnet:?xt=urn:btih:${btih}&dn=${encodeURIComponent(title)}&tr=${encodeURIComponent('http://bt1.archive.org:6969/announce')}&tr=${encodeURIComponent('http://bt2.archive.org:6969/announce')}`
    : null;

  return {
    id: cleanId,
    title,
    mp4Url: best?.url ?? null,
    mp4Label: best ? `${best.format}${best.sizeBytes ? ` · ${(best.sizeBytes / (1024 * 1024)).toFixed(1)} MB` : ''}` : null,
    mp4SizeBytes: best?.sizeBytes ?? 0,
    torrentUrl,
    magnetUrl,
    btih,
    runtime,
    allVideoUrls: videos.slice(0, 6),
  };
}

export function parseMagnetOrTorrentInput(rawInput: string): ParsedMagnetInfo {
  const raw = rawInput.trim();
  if (!raw) {
    return { ok: false, raw, kind: 'invalid', dn: '', btih: '', xl: null, trackers: [], error: 'Paste a magnet:?xt=... URI or a .torrent URL.' };
  }
  if (/^magnet:\?/i.test(raw)) {
    try {
      const qs = raw.slice(raw.indexOf('?') + 1);
      const params = new URLSearchParams(qs);
      const xts = params.getAll('xt');
      const btihMatch = xts.map(x => /^urn:btih:([a-zA-Z0-9]{32,40})$/i.exec(x.trim())).find(Boolean);
      const btih = btihMatch?.[1]?.toLowerCase() ?? '';
      if (!btih) {
        return { ok: false, raw, kind: 'invalid', dn: '', btih: '', xl: null, trackers: [], error: 'Magnet URI is missing a valid xt=urn:btih:<hash>.' };
      }
      const dn = params.get('dn') || 'Untitled torrent';
      const xlRaw = params.get('xl');
      const xl = xlRaw && Number.isFinite(Number(xlRaw)) && Number(xlRaw) > 0 ? Number(xlRaw) : null;
      const trackers = params.getAll('tr').filter(Boolean);
      return { ok: true, raw, kind: 'magnet', dn, btih, xl, trackers };
    } catch {
      return { ok: false, raw, kind: 'invalid', dn: '', btih: '', xl: null, trackers: [], error: 'Malformed magnet URI.' };
    }
  }
  try {
    const u = new URL(raw);
    if (!['http:', 'https:'].includes(u.protocol)) throw new Error('bad');
    return {
      ok: true,
      raw,
      kind: 'torrent-url',
      dn: u.pathname.split('/').filter(Boolean).pop() || u.hostname,
      btih: '',
      xl: null,
      trackers: [],
    };
  } catch {
    return { ok: false, raw, kind: 'invalid', dn: '', btih: '', xl: null, trackers: [], error: 'Enter a magnet:? URI or https://... .torrent URL.' };
  }
}
