import { Compass, Flag, Globe, HelpCircle, Leaf, MapPin, Navigation, PawPrint, RotateCcw, Ruler, Search, Sparkles, Trees } from 'lucide-react';
import { useMemo, useState } from 'react';
import { projectPoint, WORLD_CONTINENTS, WORLD_PLACES, WORLD_REGIONS, type PlaceKind, type WorldPlace, type WorldRegionId } from '@/data/knowledge/worldMap';
import { ALL_WORLD_COUNTRIES, countryFlagEmoji } from '@/data/knowledge/worldCountries';
import { WORLD_FLAGS, WORLD_NATURE, type NatureKind, type WorldFlagSpec, type WorldNatureEntry } from '@/data/knowledge/worldFlags';
import { getSettings } from '@/lib/storage';
import { addXp } from '@/lib/xp';
import { haptic, hashStr, seededShuffle } from '@/lib/utils';
import { Btn, Chip, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';

type MapTab = 'atlas' | 'countries' | 'flags' | 'distance' | 'quiz';
type AtlasLayer = 'geo' | 'nature';
type PinMarker = { id: string; name: string; sub: string; lat: number; lon: number; color: string };

function haversineKm(a: WorldPlace, b: WorldPlace): number {
  const rad = (n: number) => (n * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function approxSolarTime(lon: number): string {
  const offsetHours = Math.round(lon / 15);
  const now = new Date();
  const utcMins = now.getUTCHours() * 60 + now.getUTCMinutes();
  const localMins = (utcMins + offsetHours * 60 + 1440) % 1440;
  const h = String(Math.floor(localMins / 60)).padStart(2, '0');
  const m = String(localMins % 60).padStart(2, '0');
  const sign = offsetHours >= 0 ? `+${offsetHours}` : `${offsetHours}`;
  return `${h}:${m} (Solar UTC${sign})`;
}

export function FlagSvg({ flag, className = 'h-10 w-16 rounded-md border border-white/20 shadow' }: { flag: WorldFlagSpec; className?: string }) {
  const [c1, c2, c3 = '#000000', c4 = '#FFFFFF'] = flag.colors;
  const starPts = (cx: number, cy: number, rOuter: number, rInner: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <svg viewBox="0 0 60 40" className={className} role="img" aria-label={`Flag of ${flag.country}`}>
      {flag.type === 'pakistan' && <>
        <rect width="60" height="40" fill={c1} />
        <rect width="15" height="40" fill={c2} />
        <circle cx="38" cy="20" r="10.5" fill={c2} />
        <circle cx="41" cy="17.8" r="8.6" fill={c1} />
        <polygon points={starPts(43.5, 16, 4.2, 1.7)} fill={c2} />
      </>}
      {flag.type === 'turkiye' && <>
        <rect width="60" height="40" fill={c1} />
        <circle cx="24" cy="20" r="10" fill={c2} />
        <circle cx="26.5" cy="20" r="8" fill={c1} />
        <polygon points={starPts(37, 20, 4.2, 1.7)} fill={c2} />
      </>}
      {flag.type === 'saudi' && <>
        <rect width="60" height="40" fill={c1} />
        <text x="30" y="18" textAnchor="middle" fontSize="6.5" fill={c2} fontWeight="bold">لا إله إلا الله</text>
        <rect x="14" y="25" width="32" height="2.4" rx="1.2" fill={c2} />
        <rect x="42" y="23.5" width="4" height="5" rx="1" fill={c2} />
      </>}
      {flag.type === 'uae' && <>
        <rect y="0" width="60" height="13.4" fill={c2} />
        <rect y="13.3" width="60" height="13.4" fill={c3} />
        <rect y="26.6" width="60" height="13.4" fill={c4} />
        <rect x="0" y="0" width="15" height="40" fill={c1} />
      </>}
      {flag.type === 'iran' && <>
        <rect y="0" width="60" height="13.4" fill={c1} />
        <rect y="13.3" width="60" height="13.4" fill={c2} />
        <rect y="26.6" width="60" height="13.4" fill={c3} />
        <circle cx="30" cy="20" r="4.2" fill="none" stroke={c3} strokeWidth="1.5" />
      </>}
      {flag.type === 'egypt' && <>
        <rect y="0" width="60" height="13.4" fill={c1} />
        <rect y="13.3" width="60" height="13.4" fill={c2} />
        <rect y="26.6" width="60" height="13.4" fill={c3} />
        <polygon points="30,15 33,22 27,22" fill={c4} />
      </>}
      {flag.type === 'china' && <>
        <rect width="60" height="40" fill={c1} />
        <polygon points={starPts(12, 11, 5.5, 2.2)} fill={c2} />
        <polygon points={starPts(21, 5, 1.8, 0.8)} fill={c2} />
        <polygon points={starPts(24, 9, 1.8, 0.8)} fill={c2} />
        <polygon points={starPts(24, 14, 1.8, 0.8)} fill={c2} />
        <polygon points={starPts(21, 18, 1.8, 0.8)} fill={c2} />
      </>}
      {flag.type === 'japan' && <>
        <rect width="60" height="40" fill={c1} />
        <circle cx="30" cy="20" r="10.5" fill={c2} />
      </>}
      {flag.type === 'south-korea' && <>
        <rect width="60" height="40" fill={c1} />
        <path d="M30,11 A9,9 0 0,1 30,29 A4.5,4.5 0 0,1 30,20 A4.5,4.5 0 0,0 30,11 Z" fill={c2} />
        <path d="M30,11 A9,9 0 0,0 30,29 A4.5,4.5 0 0,0 30,20 A4.5,4.5 0 0,1 30,11 Z" fill={c3} />
        <line x1="10" y1="8" x2="17" y2="13" stroke={c4} strokeWidth="2.2" />
        <line x1="43" y1="13" x2="50" y2="8" stroke={c4} strokeWidth="2.2" />
        <line x1="10" y1="32" x2="17" y2="27" stroke={c4} strokeWidth="2.2" />
        <line x1="43" y1="27" x2="50" y2="32" stroke={c4} strokeWidth="2.2" />
      </>}
      {flag.type === 'india' && <>
        <rect y="0" width="60" height="13.4" fill={c1} />
        <rect y="13.3" width="60" height="13.4" fill={c2} />
        <rect y="26.6" width="60" height="13.4" fill={c3} />
        <circle cx="30" cy="20" r="4.8" fill="none" stroke={c4} strokeWidth="1.2" />
        <circle cx="30" cy="20" r="1.1" fill={c4} />
      </>}
      {flag.type === 'bd' && <>
        <rect width="60" height="40" fill={c1} />
        <circle cx="27" cy="20" r="10.5" fill={c2} />
      </>}
      {flag.type === 'malaysia' && <>
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} y={i * (40 / 14)} width="60" height={40 / 14 + 0.3} fill={i % 2 === 0 ? c1 : c2} />
        ))}
        <rect width="30" height="22" fill={c3} />
        <circle cx="13" cy="11" r="6" fill={c4} />
        <circle cx="15" cy="11" r="5" fill={c3} />
        <polygon points={starPts(19.5, 11, 3.8, 1.6)} fill={c4} />
      </>}
      {flag.type === 'uk' && <>
        <rect width="60" height="40" fill={c1} />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke={c2} strokeWidth="7" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke={c3} strokeWidth="3.2" />
        <path d="M30,0 V40 M0,20 H60" stroke={c2} strokeWidth="10" />
        <path d="M30,0 V40 M0,20 H60" stroke={c3} strokeWidth="6" />
      </>}
      {flag.type === 'tri-v' && <>
        <rect x="0" width="20.2" height="40" fill={c1} />
        <rect x="20" width="20.2" height="40" fill={c2} />
        <rect x="40" width="20" height="40" fill={c3} />
      </>}
      {flag.type === 'tri-h' && <>
        <rect y="0" width="60" height="13.5" fill={c1} />
        <rect y="13.3" width="60" height="13.5" fill={c2} />
        <rect y="26.6" width="60" height="13.5" fill={c3} />
      </>}
      {flag.type === 'bi-h' && <>
        <rect y="0" width="60" height="20.2" fill={c1} />
        <rect y="20" width="60" height="20" fill={c2} />
      </>}
      {flag.type === 'switzerland' && <>
        <rect width="60" height="40" fill={c1} />
        <rect x="25.5" y="9" width="9" height="22" fill={c2} />
        <rect x="19" y="15.5" width="22" height="9" fill={c2} />
      </>}
      {flag.type === 'usa' && <>
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} y={i * (40 / 13)} width="60" height={40 / 13 + 0.3} fill={i % 2 === 0 ? c1 : c2} />
        ))}
        <rect width="26" height="21.5" fill={c3} />
        {[6, 13, 20].flatMap(cx => [5, 11, 17].map(cy => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.2" fill={c2} />))}
      </>}
      {flag.type === 'canada' && <>
        <rect x="0" width="15" height="40" fill={c1} />
        <rect x="15" width="30" height="40" fill={c2} />
        <rect x="45" width="15" height="40" fill={c1} />
        <polygon points="30,9 33,17 40,16 35,22 37,26 31,25 31,31 29,31 29,25 23,26 25,22 20,16 27,17" fill={c1} />
      </>}
      {flag.type === 'brazil' && <>
        <rect width="60" height="40" fill={c1} />
        <polygon points="30,5 54,20 30,35 6,20" fill={c2} />
        <circle cx="30" cy="20" r="8.5" fill={c3} />
        <path d="M22,21 Q30,17 38,22" fill="none" stroke={c4} strokeWidth="1.8" />
      </>}
      {flag.type === 'south-africa' && <>
        <rect width="60" height="40" fill="#000000" />
        <rect y="0" width="60" height="14" fill={c1} />
        <rect y="26" width="60" height="14" fill={c3} />
        <path d="M0,0 L26,20 L0,40" fill="none" stroke={c4} strokeWidth="9" />
        <path d="M0,5 L24,20 L0,35 M22,20 H60" fill="none" stroke="#FFFFFF" strokeWidth="9" />
        <path d="M0,5 L24,20 L0,35 M22,20 H60" fill="none" stroke={c2} strokeWidth="5.5" />
      </>}
      {(flag.type === 'australia' || flag.type === 'nz') && <>
        <rect width="60" height="40" fill={c1} />
        <rect width="26" height="20" fill={c1} />
        <path d="M0,0 L26,20 M26,0 L0,20" stroke={c2} strokeWidth="3.5" />
        <path d="M13,0 V20 M0,10 H26" stroke={c2} strokeWidth="5" />
        <path d="M13,0 V20 M0,10 H26" stroke={c3} strokeWidth="2.8" />
        {flag.type === 'australia' && <polygon points={starPts(13, 30, 4.5, 2)} fill={c2} />}
        {[[45, 9], [39, 17], [51, 16], [45, 29]].map(([sx, sy], idx) => (
          <polygon key={idx} points={starPts(sx, sy, 2.5, 1.1)} fill={flag.type === 'nz' ? c3 : c2} stroke={flag.type === 'nz' ? c2 : 'none'} strokeWidth="0.5" />
        ))}
      </>}
      {flag.type === 'palestine' && <>
        <rect y="0" width="60" height="13.4" fill={c1} />
        <rect y="13.3" width="60" height="13.4" fill={c2} />
        <rect y="26.6" width="60" height="13.4" fill={c3} />
        <polygon points="0,0 24,20 0,40" fill={c4} />
      </>}
      {flag.type === 'qatar' && <>
        <rect width="60" height="40" fill={c2} />
        <polygon points="0,0 16,0 20,2.2 16,4.4 20,6.6 16,8.8 20,11.1 16,13.3 20,15.5 16,17.7 20,20 16,22.2 20,24.4 16,26.6 20,28.8 16,31.1 20,33.3 16,35.5 20,37.7 16,40 0,40" fill={c1} />
      </>}
      {flag.type === 'nordic' && <>
        <rect width="60" height="40" fill={c1} />
        <rect x="17" width="8.5" height="40" fill={c3 !== '#000000' ? c3 : c2} />
        <rect y="15.7" width="60" height="8.5" fill={c3 !== '#000000' ? c3 : c2} />
        {flag.colors[2] && <>
          <rect x="19" width="4.5" height="40" fill={c2} />
          <rect y="17.7" width="60" height="4.5" fill={c2} />
        </>}
      </>}
      {flag.type === 'greece' && <>
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} y={i * (40 / 9)} width="60" height={40 / 9 + 0.3} fill={i % 2 === 0 ? c1 : c2} />
        ))}
        <rect width="22.5" height="22.2" fill={c1} />
        <rect x="9" width="4.5" height="22.2" fill={c2} />
        <rect y="8.8" width="22.5" height="4.5" fill={c2} />
      </>}
    </svg>
  );
}

export default function WorldMap({ onBack, onNavigate }: ModuleProps) {
  const [tab, setTab] = useState<MapTab>('atlas');
  const [atlasLayer, setAtlasLayer] = useState<AtlasLayer>('geo');
  const [region, setRegion] = useState<WorldRegionId>('world');
  const [kindFilter, setKindFilter] = useState<'all' | PlaceKind>('all');
  const [natureFilter, setNatureFilter] = useState<'all' | NatureKind>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('pakistan');
  const [selectedNatureId, setSelectedNatureId] = useState('nat-markhor');
  const [stats, setStats] = useLocalState<{ explored: string[]; bestQuiz: number }>('nova_worldmap_stats', {
    explored: ['pakistan'],
    bestQuiz: 0,
  });

  // All-countries directory state
  const [countryQuery, setCountryQuery] = useState('');
  const [countryCont, setCountryCont] = useState<string>('All');
  const fullAtlas = getSettings().experimental?.countryAtlasFull !== false;

  // Distance & interactive map zoom state
  const [mapZoom, setMapZoom] = useState<1 | 1.6 | 2.5>(1);
  const [pointAId, setPointAId] = useState('pakistan');
  const [pointBId, setPointBId] = useState('strait-hormuz');

  // Flags sub-mode & quiz state
  const [flagView, setFlagView] = useState<'quiz' | 'browse'>('quiz');
  const [flagLen, setFlagLen] = useState<8 | 15 | 25>(8);
  const [flagQuery, setFlagQuery] = useState('');
  const [flagSeed, setFlagSeed] = useState(1);
  const [flagIdx, setFlagIdx] = useState(0);
  const [flagScore, setFlagScore] = useState(0);
  const [flagPicked, setFlagPicked] = useState<string | null>(null);
  const [flagDone, setFlagDone] = useState(false);

  // Map Challenge (Pin Geo, Animals/Plants, Capitals Blitz, Landmarks/Straits) state
  const [quizPoolMode, setQuizPoolMode] = useState<'geo' | 'nature' | 'capitals' | 'straits'>('geo');
  const [quizLen, setQuizLen] = useState<6 | 10 | 15>(6);
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  const visiblePlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORLD_PLACES.filter(p =>
      (kindFilter === 'all' || p.kind === kindFilter) &&
      (region === 'world' || p.region === region) &&
      (!q || `${p.name} ${p.capital ?? ''} ${p.continent} ${p.tag} ${p.summary}`.toLowerCase().includes(q)),
    );
  }, [kindFilter, region, query]);

  const visibleNature = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORLD_NATURE.filter(n =>
      (natureFilter === 'all' || n.kind === natureFilter) &&
      (region === 'world' || n.region === region) &&
      (!q || `${n.name} ${n.biome} ${n.regionsSummary} ${n.note}`.toLowerCase().includes(q)),
    );
  }, [natureFilter, region, query]);

  const selectedGeo = useMemo(
    () => WORLD_PLACES.find(p => p.id === selectedId) ?? visiblePlaces[0] ?? WORLD_PLACES[0],
    [selectedId, visiblePlaces],
  );
  const selectedNature = useMemo(
    () => WORLD_NATURE.find(n => n.id === selectedNatureId) ?? visibleNature[0] ?? WORLD_NATURE[0],
    [selectedNatureId, visibleNature],
  );

  const selectPin = (id: string) => {
    if (atlasLayer === 'geo') setSelectedId(id);
    else setSelectedNatureId(id);
    setStats(s => (s.explored.includes(id) ? s : { ...s, explored: [...s.explored, id] }));
    haptic(6);
  };

  const regionObj = WORLD_REGIONS.find(r => r.id === region) ?? WORLD_REGIONS[0];
  const pointA = WORLD_PLACES.find(p => p.id === pointAId) ?? WORLD_PLACES[0];
  const pointB = WORLD_PLACES.find(p => p.id === pointBId) ?? WORLD_PLACES[1];
  const distKm = useMemo(() => haversineKm(pointA, pointB), [pointA, pointB]);

  // Flag Quiz deck
  const flagDeck = useMemo(() => seededShuffle(WORLD_FLAGS, flagSeed * 131 + hashStr('flags')).slice(0, Math.min(flagLen, WORLD_FLAGS.length)), [flagSeed, flagLen]);
  const currentFlag = flagDeck[flagIdx];
  const flagChoices = useMemo(() => {
    if (!currentFlag) return [];
    const decoys = seededShuffle(WORLD_FLAGS.filter(f => f.id !== currentFlag.id), flagSeed + flagIdx * 19).slice(0, 3);
    return seededShuffle([currentFlag, ...decoys], flagSeed + flagIdx * 23);
  }, [currentFlag, flagSeed, flagIdx]);

  const pickFlag = (id: string) => {
    if (!currentFlag || flagPicked !== null) return;
    setFlagPicked(id);
    if (id === currentFlag.id) { setFlagScore(s => s + 1); addXp(3, 'World Flag quiz'); haptic(10); }
    else haptic(30);
  };
  const nextFlag = () => {
    if (flagIdx + 1 >= flagDeck.length) {
      if (flagScore >= 5) addXp(10, 'Flag challenge clear');
      setFlagDone(true);
    } else {
      setFlagIdx(i => i + 1);
      setFlagPicked(null);
    }
  };
  const resetFlagQuiz = (nextLen: 8 | 15 | 25 = flagLen) => { setFlagLen(nextLen); setFlagSeed(s => s + 1); setFlagIdx(0); setFlagScore(0); setFlagPicked(null); setFlagDone(false); };

  // Map Quiz deck (Places / Nature / Capitals Blitz / Straits & Landmarks)
  const quizItems = useMemo<(WorldPlace | WorldNatureEntry)[]>(() => {
    const src: (WorldPlace | WorldNatureEntry)[] =
      quizPoolMode === 'nature'
        ? WORLD_NATURE
        : quizPoolMode === 'capitals'
          ? WORLD_PLACES.filter(p => !!p.capital)
          : quizPoolMode === 'straits'
            ? WORLD_PLACES.filter(p => p.kind === 'strait' || p.kind === 'landmark')
            : WORLD_PLACES;
    return seededShuffle(src, quizSeed * 97 + hashStr(quizPoolMode)).slice(0, Math.min(quizLen, src.length));
  }, [quizPoolMode, quizSeed, quizLen]);
  const currentTarget = quizItems[quizIdx];
  const quizChoices = useMemo(() => {
    if (!currentTarget) return [];
    const src: (WorldPlace | WorldNatureEntry)[] =
      quizPoolMode === 'nature'
        ? WORLD_NATURE
        : quizPoolMode === 'capitals'
          ? WORLD_PLACES.filter(p => !!p.capital)
          : quizPoolMode === 'straits'
            ? WORLD_PLACES.filter(p => p.kind === 'strait' || p.kind === 'landmark')
            : WORLD_PLACES;
    const decoys = seededShuffle(src.filter(x => x.id !== currentTarget.id), quizSeed + quizIdx * 31).slice(0, 3);
    return seededShuffle([currentTarget, ...decoys], quizSeed + quizIdx * 17);
  }, [currentTarget, quizPoolMode, quizSeed, quizIdx]);

  const pickQuizPlace = (id: string) => {
    if (!currentTarget || quizPicked !== null) return;
    setQuizPicked(id);
    if (id === currentTarget.id) { setQuizScore(s => s + 1); addXp(2, 'World Map challenge'); haptic(10); }
    else haptic(30);
  };
  const nextQuizStep = () => {
    if (quizIdx + 1 >= quizItems.length) {
      setStats(s => ({ ...s, bestQuiz: Math.max(s.bestQuiz, quizScore) }));
      if (quizScore >= 4) addXp(5, 'World Map round');
      setQuizDone(true);
    } else {
      setQuizIdx(i => i + 1);
      setQuizPicked(null);
    }
  };
  const resetQuiz = (nextPool: 'geo' | 'nature' | 'capitals' | 'straits' = quizPoolMode, nextLen: 6 | 10 | 15 = quizLen) => {
    setQuizPoolMode(nextPool);
    setQuizLen(nextLen);
    setQuizSeed(s => s + 1);
    setQuizIdx(0);
    setQuizScore(0);
    setQuizPicked(null);
    setQuizDone(false);
  };

  const renderSvgMap = (
    highlightId: string,
    markers: PinMarker[],
    onSelect: (id: string) => void,
    routePair?: [WorldPlace, WorldPlace],
    viewBox = regionObj.viewBox,
    hideLabels = false,
  ) => {
    const eq = projectPoint(0, 0).y;
    const cancer = projectPoint(23.5, 0).y;
    const capricorn = projectPoint(-23.5, 0).y;
    const primeX = projectPoint(0, 0).x;
    const pa = routePair ? projectPoint(routePair[0].lat, routePair[0].lon) : null;
    const pb = routePair ? projectPoint(routePair[1].lat, routePair[1].lon) : null;
    const midX = pa && pb ? (pa.x + pb.x) / 2 : 0;
    const midY = pa && pb ? Math.min(pa.y, pb.y) - Math.min(45, Math.abs(pa.x - pb.x) * 0.2) : 0;

    return (
      <div className="bento overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(34,211,238,0.09),rgba(7,9,14,0.92))] p-2">
        <svg viewBox={viewBox} className="h-[210px] w-full select-none rounded-xl" role="img" aria-label="Interactive offline World Map">
          <line x1="0" y1={eq} x2="720" y2={eq} stroke="rgba(34,211,238,0.28)" strokeWidth="0.7" strokeDasharray="3 3" />
          <line x1="0" y1={cancer} x2="720" y2={cancer} stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="2 3" />
          <line x1="0" y1={capricorn} x2="720" y2={capricorn} stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="2 3" />
          <line x1={primeX} y1="0" x2={primeX} y2="360" stroke="rgba(255,255,255,0.12)" strokeWidth="0.6" strokeDasharray="2 3" />
          <text x="8" y={eq - 3} fontSize="7" fill="rgba(34,211,238,0.55)">Equator 0°</text>
          {WORLD_CONTINENTS.map(c => (
            <path key={c.id} d={c.d} fill="rgba(139,92,246,0.22)" stroke="rgba(196,181,253,0.45)" strokeWidth="0.85" strokeLinejoin="round" />
          ))}
          {pa && pb && (
            <path d={`M ${pa.x.toFixed(1)} ${pa.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${pb.x.toFixed(1)} ${pb.y.toFixed(1)}`} fill="none" stroke="#22d3ee" strokeWidth="1.6" strokeDasharray="4 2" />
          )}
          {markers.map(p => {
            const pt = projectPoint(p.lat, p.lon);
            const active = p.id === highlightId;
            const r = viewBox === '0 0 720 360' ? (active ? 5.2 : 3.2) : active ? 3.2 : 2.1;
            return (
              <g
                key={p.id}
                onClick={() => onSelect(p.id)}
                style={{ cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                aria-label={`Select ${p.name}`}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p.id); } }}
              >
                {active && <circle cx={pt.x} cy={pt.y} r={r * 2} fill="none" stroke={p.color} strokeWidth="0.9" opacity="0.7" />}
                <circle cx={pt.x} cy={pt.y} r={r} fill={active ? '#ffffff' : p.color} stroke={active ? p.color : '#07090e'} strokeWidth={active ? 1.4 : 0.7} />
                {!hideLabels && (active || viewBox !== '0 0 720 360') && (
                  <text x={pt.x + r + 2} y={pt.y + 1.8} fontSize={viewBox === '0 0 720 360' ? '8' : '4.5'} fontWeight={active ? 'bold' : 'normal'} fill={active ? '#ffffff' : 'rgba(232,235,244,0.82)'}>
                    {p.name.split(' (')[0].split(' · ')[0]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[9px] text-[var(--muted)]">
          {atlasLayer === 'geo' ? (
            <span className="flex items-center gap-2">
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#22d3ee]" />Country</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#f59e0b]" />Strait</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#34d399]" />Landmark</span>
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#f59e0b]" />Animal</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#fb7185]" />Fruit/Crop</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#34d399]" />Tree/Forest</span>
            </span>
          )}
          <span>Offline Vector Atlas</span>
        </div>
      </div>
    );
  };

  const geoMarkers: PinMarker[] = visiblePlaces.map(p => ({
    id: p.id, name: p.name, sub: p.capital || p.tag, lat: p.lat, lon: p.lon,
    color: p.kind === 'strait' ? '#f59e0b' : p.kind === 'landmark' ? '#34d399' : '#22d3ee',
  }));
  const natureMarkers: PinMarker[] = visibleNature.map(n => ({
    id: n.id, name: n.name, sub: n.biome, lat: n.lat, lon: n.lon,
    color: n.kind === 'animal' ? '#f59e0b' : n.kind === 'fruit' ? '#fb7185' : '#34d399',
  }));

  const filteredFlags = WORLD_FLAGS.filter(f =>
    !flagQuery.trim() || `${f.country} ${f.capital} ${f.region} ${f.symbolism}`.toLowerCase().includes(flagQuery.trim().toLowerCase()),
  );

  return (
    <ModuleShell
      title="World Map"
      sub={`${WORLD_PLACES.length} places · ${WORLD_FLAGS.length} flags · ${WORLD_NATURE.length} habitats`}
      onBack={onBack}
      icon={<Globe size={17} />}
      right={<Chip tone="accent">{stats.explored.length}/{WORLD_PLACES.length + WORLD_NATURE.length}</Chip>}
    >
      <Tabs
        tabs={[
          { id: 'atlas', label: 'Map & Habitats' },
          ...(fullAtlas ? [{ id: 'countries' as const, label: `Countries (${ALL_WORLD_COUNTRIES.length})` }] : []),
          { id: 'flags', label: `Flags (${WORLD_FLAGS.length})` },
          { id: 'distance', label: 'Distance' },
          { id: 'quiz', label: 'Map Quiz' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'countries' && fullAtlas && (() => {
        const conts = ['All', 'Asia', 'Europe', 'Africa', 'North America', 'South America', 'Oceania'];
        const cq = countryQuery.trim().toLowerCase();
        const rows = ALL_WORLD_COUNTRIES.filter(c =>
          (countryCont === 'All' || c.continent.includes(countryCont)) &&
          (!cq || `${c.name} ${c.capital} ${c.currency} ${c.iso2} ${c.continent}`.toLowerCase().includes(cq)),
        );
        return (
          <div className="space-y-2.5">
            <div className="bento-hero flex items-center justify-between gap-2 p-3">
              <div>
                <p className="micro text-[var(--accent-2)]">Complete UN + Sovereign Directory</p>
                <p className="text-[13.5px] font-bold">{rows.length} / {ALL_WORLD_COUNTRIES.length} Sovereign Nations</p>
              </div>
              <Chip tone="ok">195 Complete</Chip>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-1">
              <Search size={14} className="shrink-0 text-[var(--muted)]" />
              <input value={countryQuery} onChange={e => setCountryQuery(e.target.value)} placeholder="Search any country, capital, currency, ISO…" aria-label="Search all world countries" className="w-full bg-transparent py-1.5 text-[11.5px] outline-none" />
            </div>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              {conts.map(ct => (
                <button key={ct} type="button" onClick={() => setCountryCont(ct)} className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${countryCont === ct ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{ct}</button>
              ))}
            </div>
            <div className="space-y-1.5">
              {rows.map(c => {
                const place = WORLD_PLACES.find(p => p.name.toLowerCase() === c.name.toLowerCase() || p.id === `country-${c.iso2.toLowerCase()}`);
                return (
                  <div key={c.iso2} className="bento flex items-center justify-between gap-2.5 p-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="text-[22px] leading-none" aria-hidden>{countryFlagEmoji(c.iso2)}</span>
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold">{c.name} <span className="font-mono text-[9.5px] text-[var(--muted)]">({c.iso2})</span></p>
                        <p className="truncate text-[10px] text-[var(--accent-2)]">Capital: {c.capital} · {c.currency}</p>
                        <p className="font-mono text-[9px] text-[var(--muted)]">{c.continent} · {c.lat.toFixed(1)}°, {c.lon.toFixed(1)}°</p>
                      </div>
                    </div>
                    {place && (
                      <div className="flex shrink-0 gap-1">
                        <Btn small onClick={() => { setAtlasLayer('geo'); setSelectedId(place.id); setRegion(c.region); setMapZoom(1.6); setTab('atlas'); haptic(6); }}><MapPin size={11} /> Pin</Btn>
                        <Btn small onClick={() => { setPointAId('pakistan'); setPointBId(place.id); setTab('distance'); }}><Ruler size={11} /></Btn>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {tab === 'atlas' && (
        <>
          {/* Layer toggle: Geography vs Wildlife/Fruits/Trees */}
          <div className="mb-2 grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => setAtlasLayer('geo')} className={`flex min-h-9 items-center justify-center gap-1.5 rounded-xl border text-[10.5px] font-bold ${atlasLayer === 'geo' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
              <Globe size={13} /> Countries &amp; Straits
            </button>
            <button type="button" onClick={() => setAtlasLayer('nature')} className={`flex min-h-9 items-center justify-center gap-1.5 rounded-xl border text-[10.5px] font-bold ${atlasLayer === 'nature' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
              <PawPrint size={13} /> Animals · Fruits · Trees
            </button>
          </div>

          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              {WORLD_REGIONS.map(r => (
                <button key={r.id} type="button" onClick={() => { setRegion(r.id); setMapZoom(1); }} className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${region === r.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
                  {r.label}
                </button>
              ))}
            </div>
            <div className="flex shrink-0 gap-1">
              {([1, 1.6, 2.5] as const).map(z => (
                <button key={z} type="button" onClick={() => setMapZoom(z)} className={`rounded-lg border px-2 py-1 text-[9px] font-bold ${mapZoom === z ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`}>{z}×</button>
              ))}
            </div>
          </div>

          {renderSvgMap(
            atlasLayer === 'geo' ? selectedGeo.id : selectedNature.id,
            atlasLayer === 'geo' ? geoMarkers : natureMarkers,
            selectPin,
            undefined,
            (() => {
              if (mapZoom === 1) return regionObj.viewBox;
              const focus = atlasLayer === 'geo' ? selectedGeo : selectedNature;
              const pt = projectPoint(focus.lat, focus.lon);
              const w = 720 / mapZoom;
              const h = 360 / mapZoom;
              const x = Math.max(0, Math.min(720 - w, pt.x - w / 2));
              const y = Math.max(0, Math.min(360 - h, pt.y - h / 2));
              return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
            })(),
          )}

          {atlasLayer === 'geo' ? (
            <div className="bento-hero mt-3 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="micro">{selectedGeo.continent} · {selectedGeo.tag}</p>
                  <h2 className="mt-0.5 text-[16px] font-bold">{selectedGeo.name}</h2>
                </div>
                <Chip tone={selectedGeo.kind === 'strait' ? 'warn' : selectedGeo.kind === 'landmark' ? 'ok' : 'info'}>{selectedGeo.kind}</Chip>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">Coordinates</p><p className="font-mono font-semibold">{selectedGeo.lat.toFixed(2)}°, {selectedGeo.lon.toFixed(2)}°</p></div>
                <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">Local solar time</p><p className="font-mono font-semibold">{approxSolarTime(selectedGeo.lon)}</p></div>
                {selectedGeo.capital && <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">Capital</p><p className="font-semibold text-[var(--accent-2)]">{selectedGeo.capital}</p></div>}
                {selectedGeo.currency && <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">Currency</p><p className="font-semibold">{selectedGeo.currency}</p></div>}
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed">{selectedGeo.summary}</p>
              <div className="mt-2 rounded-lg border border-[var(--accent)]/25 bg-[var(--accent)]/[.07] p-2.5">
                <p className="micro text-[var(--accent-2)]">Exam &amp; GK Relevance</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed">{selectedGeo.examRelevance}</p>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Btn small onClick={() => { setPointAId('pakistan'); setPointBId(selectedGeo.id); setTab('distance'); }}><Ruler size={12} /> Measure from Pakistan</Btn>
                <Btn small onClick={() => onNavigate('gk')}><Compass size={12} /> Open General Knowledge</Btn>
              </div>
            </div>
          ) : (
            <div className="bento-hero mt-3 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="micro">{selectedNature.biome}</p>
                  <h2 className="mt-0.5 text-[16px] font-bold">{selectedNature.name}</h2>
                </div>
                <Chip tone={selectedNature.kind === 'animal' ? 'warn' : selectedNature.kind === 'fruit' ? 'bad' : 'ok'}>{selectedNature.kind}</Chip>
              </div>
              <div className="mt-2 rounded-lg bg-white/[.04] p-2.5">
                <p className="micro text-[var(--accent-2)]">Where most live / grow</p>
                <p className="mt-0.5 text-[11.5px] font-semibold">{selectedNature.regionsSummary}</p>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed">{selectedNature.note}</p>
              <p className="mt-1.5 font-mono text-[9.5px] text-[var(--muted)]">Pinned around {selectedNature.lat.toFixed(1)}°, {selectedNature.lon.toFixed(1)}°</p>
            </div>
          )}

          <Section title={atlasLayer === 'geo' ? `Filter places (${visiblePlaces.length})` : `Filter habitats (${visibleNature.length})`} className="mt-3">
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-1">
              <Search size={14} className="shrink-0 text-[var(--muted)]" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder={atlasLayer === 'geo' ? 'Search country, strait, capital…' : 'Search animal, fruit, tree or biome…'} aria-label="Search world map" className="w-full bg-transparent py-1.5 text-[11.5px] outline-none" />
            </div>
            {atlasLayer === 'geo' ? (
              <>
                <div className="mb-2 flex gap-1.5">
                  {([['all', 'All'], ['country', 'Countries'], ['strait', 'Straits'], ['landmark', 'Landmarks']] as const).map(([k, lbl]) => (
                    <button key={k} type="button" onClick={() => setKindFilter(k)} className={`flex-1 rounded-lg border py-1.5 text-[10px] font-semibold ${kindFilter === k ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{lbl}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {visiblePlaces.map(p => (
                    <button key={p.id} type="button" onClick={() => selectPin(p.id)} className={`bento bento-tile flex items-center gap-2 p-2.5 text-left ${selectedGeo.id === p.id ? 'border-[var(--accent)]' : ''}`}>
                      <MapPin size={13} className="shrink-0 text-[var(--accent-2)]" />
                      <div className="min-w-0"><p className="truncate text-[11px] font-semibold">{p.name}</p><p className="truncate text-[9px] text-[var(--muted)]">{p.capital || p.tag}</p></div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="mb-2 flex gap-1.5">
                  {([['all', 'All'], ['animal', 'Animals'], ['fruit', 'Fruits & Crops'], ['tree', 'Trees']] as const).map(([k, lbl]) => (
                    <button key={k} type="button" onClick={() => setNatureFilter(k)} className={`flex-1 rounded-lg border py-1.5 text-[10px] font-semibold ${natureFilter === k ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{lbl}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {visibleNature.map(n => (
                    <button key={n.id} type="button" onClick={() => selectPin(n.id)} className={`bento bento-tile flex items-center gap-2 p-2.5 text-left ${selectedNature.id === n.id ? 'border-[var(--accent)]' : ''}`}>
                      {n.kind === 'animal' ? <PawPrint size={13} className="shrink-0 text-[#f59e0b]" /> : n.kind === 'fruit' ? <Leaf size={13} className="shrink-0 text-[#fb7185]" /> : <Trees size={13} className="shrink-0 text-[#34d399]" />}
                      <div className="min-w-0"><p className="truncate text-[11px] font-semibold">{n.name}</p><p className="truncate text-[9px] text-[var(--muted)]">{n.biome}</p></div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </Section>
        </>
      )}

      {tab === 'flags' && (
        <>
          <div className="mb-3 grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => setFlagView('quiz')} className={`flex min-h-9 items-center justify-center gap-1.5 rounded-xl border text-[11px] font-bold ${flagView === 'quiz' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}><Flag size={13} /> Flag Quiz</button>
            <button type="button" onClick={() => setFlagView('browse')} className={`flex min-h-9 items-center justify-center gap-1.5 rounded-xl border text-[11px] font-bold ${flagView === 'browse' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}><Search size={13} /> Flag Directory</button>
          </div>
          {flagView === 'quiz' ? (
            flagDone ? (
              <div className="bento-hero p-5 text-center">
                <Sparkles size={26} className="mx-auto text-[var(--accent-2)]" />
                <p className="mt-2 text-[24px] font-bold tabular">{flagScore} / {flagDeck.length}</p>
                <p className="mt-1 text-[11px] text-[var(--muted)]">Offline Flag Recognition Round Complete.</p>
                <Btn variant="grad" className="mt-3" onClick={() => resetFlagQuiz(flagLen)}><RotateCcw size={13} /> New Flag Round</Btn>
              </div>
            ) : currentFlag && (
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="micro">Flag {flagIdx + 1} of {flagDeck.length}</span>
                  <div className="flex items-center gap-1">
                    {([8, 15, 25] as const).map(n => (
                      <button key={n} type="button" onClick={() => resetFlagQuiz(n)} className={`rounded-md border px-2 py-0.5 text-[9px] font-bold ${flagLen === n ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`}>{n}</button>
                    ))}
                    <Chip tone="accent">Score {flagScore}</Chip>
                  </div>
                </div>
                <div className="bento-hero mb-3 flex flex-col items-center p-5 text-center">
                  <FlagSvg flag={currentFlag} className="h-24 w-36 rounded-lg border border-white/25 shadow-xl" />
                  <p className="mt-3 text-[13px] font-bold">Which country does this flag belong to?</p>
                </div>
                <div className="space-y-1.5">
                  {flagChoices.map(c => (
                    <button key={c.id} type="button" disabled={flagPicked !== null} onClick={() => pickFlag(c.id)} className="bento w-full p-3 text-left text-[12px]"
                      style={{ borderColor: flagPicked === null ? undefined : c.id === currentFlag.id ? 'var(--ok)' : c.id === flagPicked ? 'var(--bad)' : undefined }}>
                      <b>{c.country}</b> <span className="text-[10px] text-[var(--muted)]">· {c.region}</span>
                    </button>
                  ))}
                </div>
                {flagPicked !== null && (
                  <div className="bento mt-2.5 p-3">
                    <p className="text-[11px] font-bold" style={{ color: flagPicked === currentFlag.id ? 'var(--ok)' : 'var(--bad)' }}>
                      {flagPicked === currentFlag.id ? `Correct! ${currentFlag.country} (${currentFlag.capital})` : `Flag of ${currentFlag.country} (${currentFlag.capital})`}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{currentFlag.symbolism}</p>
                    <Btn variant="grad" className="mt-2 w-full" onClick={nextFlag}>{flagIdx + 1 >= flagDeck.length ? 'Finish round' : 'Next flag'}</Btn>
                  </div>
                )}
              </div>
            )
          ) : (
            <>
              <input value={flagQuery} onChange={e => setFlagQuery(e.target.value)} placeholder="Search country, capital or region…" aria-label="Search flags" className="field mb-2.5" />
              <div className="space-y-2">
                {filteredFlags.map(f => (
                  <div key={f.id} className="bento flex items-start gap-3 p-3">
                    <FlagSvg flag={f} className="h-11 w-16 shrink-0 rounded border border-white/20 shadow" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2"><p className="text-[12.5px] font-bold">{f.country}</p><Chip tone="info">{f.region}</Chip></div>
                      <p className="text-[10px] text-[var(--accent-2)]">Capital: {f.capital}</p>
                      <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">{f.symbolism}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {tab === 'distance' && (
        <>
          {renderSvgMap(
            pointB.id,
            [pointA, pointB].map(p => ({ id: p.id, name: p.name, sub: p.continent, lat: p.lat, lon: p.lon, color: '#22d3ee' })),
            id => setPointBId(id),
            [pointA, pointB],
            '0 0 720 360',
          )}
          <Section title="Measure Global Distance" className="mt-3">
            <div className="bento space-y-2.5 p-3">
              <label className="block"><span className="micro">Origin</span><select className="field mt-1" value={pointAId} onChange={e => setPointAId(e.target.value)}>{WORLD_PLACES.map(p => <option key={p.id} value={p.id}>{p.name} ({p.continent})</option>)}</select></label>
              <label className="block"><span className="micro">Destination</span><select className="field mt-1" value={pointBId} onChange={e => setPointBId(e.target.value)}>{WORLD_PLACES.map(p => <option key={p.id} value={p.id}>{p.name} ({p.continent})</option>)}</select></label>
              <div className="rounded-xl bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] p-3">
                <p className="micro">Great-circle surface distance</p>
                <p className="mt-0.5 text-[22px] font-black tabular">{Math.round(distKm).toLocaleString()} km</p>
                <p className="text-[10px] text-[var(--muted)]">~{Math.round(distKm * 0.621371).toLocaleString()} miles · approx. {(distKm / 850).toFixed(1)} hrs flight (850 km/h)</p>
              </div>
              <Btn small onClick={() => onNavigate('mapvault')}><Navigation size={12} /> Open GPS MapVault</Btn>
            </div>
          </Section>
        </>
      )}

      {tab === 'quiz' && (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              <Btn small variant={quizPoolMode === 'geo' ? 'grad' : 'ghost'} onClick={() => resetQuiz('geo')}>Places</Btn>
              <Btn small variant={quizPoolMode === 'capitals' ? 'grad' : 'ghost'} onClick={() => resetQuiz('capitals')}>Capitals Blitz</Btn>
              <Btn small variant={quizPoolMode === 'straits' ? 'grad' : 'ghost'} onClick={() => resetQuiz('straits')}>Straits &amp; Landmarks</Btn>
              <Btn small variant={quizPoolMode === 'nature' ? 'grad' : 'ghost'} onClick={() => resetQuiz('nature')}>Animals &amp; Plants</Btn>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {([6, 10, 15] as const).map(n => (
                <button key={n} type="button" onClick={() => resetQuiz(quizPoolMode, n)} className={`rounded-md border px-2 py-1 text-[9px] font-bold ${quizLen === n ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`}>{n}Q</button>
              ))}
              <Btn small onClick={() => resetQuiz(quizPoolMode)}><RotateCcw size={12} /></Btn>
            </div>
          </div>
          {quizDone ? (
            <div className="bento-hero p-5 text-center">
              <HelpCircle size={28} className="mx-auto text-[var(--accent-2)]" />
              <p className="mt-2 text-[24px] font-bold tabular">{quizScore} / {quizItems.length}</p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">Best map score: {Math.max(stats.bestQuiz, quizScore)}/{quizItems.length}</p>
              <Btn variant="grad" className="mt-3" onClick={() => resetQuiz(quizPoolMode)}><RotateCcw size={13} /> Play again</Btn>
            </div>
          ) : currentTarget && (
            <>
              {renderSvgMap(
                currentTarget.id,
                (quizPoolMode === 'nature' ? WORLD_NATURE : quizPoolMode === 'capitals' ? WORLD_PLACES.filter(p => !!p.capital) : WORLD_PLACES).map(x => ({ id: x.id, name: x.name, sub: '', lat: x.lat, lon: x.lon, color: quizPoolMode === 'nature' ? '#34d399' : '#22d3ee' })),
                () => {},
                undefined,
                (WORLD_REGIONS.find(r => r.id === currentTarget.region) ?? WORLD_REGIONS[0]).viewBox,
                quizPicked === null,
              )}
              <div className="bento-hero mt-3 p-3.5">
                <p className="micro">{quizPoolMode === 'capitals' ? 'Capital & currency match' : 'Identify the highlighted white pin'} ({quizIdx + 1}/{quizItems.length})</p>
                <p className="mt-1 text-[12px] font-bold">
                  {quizPoolMode === 'capitals' && 'capital' in currentTarget
                    ? `What is the capital of ${currentTarget.name}?`
                    : 'summary' in currentTarget
                      ? `Clue: ${currentTarget.summary}`
                      : `Lives / grows mostly in: ${currentTarget.regionsSummary}`}
                </p>
              </div>
              <div className="mt-2 space-y-1.5">
                {quizChoices.map(c => (
                  <button key={c.id} type="button" disabled={quizPicked !== null} onClick={() => pickQuizPlace(c.id)} className="bento w-full p-3 text-left text-[11.5px]"
                    style={{ borderColor: quizPicked === null ? undefined : c.id === currentTarget.id ? 'var(--ok)' : c.id === quizPicked ? 'var(--bad)' : undefined }}>
                    {quizPoolMode === 'capitals' && 'capital' in c ? (
                      <><b>{c.capital}</b> <span className="text-[10px] text-[var(--muted)]">· {c.currency || c.continent}</span></>
                    ) : (
                      <><b>{c.name}</b> <span className="text-[10px] text-[var(--muted)]">· {'continent' in c ? c.continent : c.biome}</span></>
                    )}
                  </button>
                ))}
              </div>
              {quizPicked !== null && (
                <div className="bento mt-2 p-3">
                  <p className="text-[11px] font-bold" style={{ color: quizPicked === currentTarget.id ? 'var(--ok)' : 'var(--bad)' }}>
                    {quizPicked === currentTarget.id ? 'Spot on!' : `Pinned location: ${currentTarget.name}`}
                  </p>
                  <p className="mt-1 text-[10.5px] text-[var(--muted)]">{'examRelevance' in currentTarget ? currentTarget.examRelevance : currentTarget.note}</p>
                  <Btn variant="grad" className="mt-2 w-full" onClick={nextQuizStep}>{quizIdx + 1 >= quizItems.length ? 'See result' : 'Next pin'}</Btn>
                </div>
              )}
            </>
          )}
        </>
      )}
    </ModuleShell>
  );
}
