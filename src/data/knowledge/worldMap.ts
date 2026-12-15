// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · OFFLINE WORLD MAP ATLAS — Equirectangular Vector Continents & Places
// ═════════════════════════════════════════════════════════════════════════════
// Projection: x = ((lon + 180) / 360) * 720, y = ((90 - lat) / 180) * 360.
// Strictly offline vector shapes and curated geographic facts for study & GK.

export type WorldRegionId =
  | 'world'
  | 'south-asia'
  | 'middle-east'
  | 'europe'
  | 'east-asia'
  | 'americas'
  | 'africa-oceania';

export type PlaceKind = 'country' | 'strait' | 'landmark';

export interface WorldPlace {
  id: string;
  name: string;
  kind: PlaceKind;
  region: Exclude<WorldRegionId, 'world'>;
  continent: string;
  lat: number;
  lon: number;
  capital?: string;
  currency?: string;
  tag: string;
  summary: string;
  examRelevance: string;
}

export const WORLD_REGIONS: { id: WorldRegionId; label: string; viewBox: string }[] = [
  { id: 'world', label: 'World (All)', viewBox: '0 0 720 360' },
  { id: 'south-asia', label: 'South Asia', viewBox: '450 96 142 96' },
  { id: 'middle-east', label: 'Middle East', viewBox: '390 88 136 92' },
  { id: 'europe', label: 'Europe', viewBox: '322 42 150 90' },
  { id: 'east-asia', label: 'East & SE Asia', viewBox: '490 68 188 138' },
  { id: 'americas', label: 'Americas', viewBox: '54 40 250 264' },
  { id: 'africa-oceania', label: 'Africa & Oceania', viewBox: '310 108 386 206' },
];

export const projectPoint = (lat: number, lon: number) => ({
  x: ((lon + 180) / 360) * 720,
  y: ((90 - lat) / 180) * 360,
});

// Simplified landmass polygons in [lon, lat] degrees converted cleanly to SVG paths.
const POLY_COORDS: { id: string; name: string; pts: [number, number][] }[] = [
  {
    id: 'north-america', name: 'North America',
    pts: [[-168, 66], [-152, 70], [-134, 69], [-115, 74], [-82, 73], [-64, 60], [-55, 51], [-66, 44], [-76, 35], [-81, 25], [-89, 21], [-83, 10], [-78, 8], [-85, 11], [-96, 16], [-105, 19], [-112, 27], [-117, 32], [-124, 42], [-130, 54], [-145, 60], [-162, 55], [-168, 66]],
  },
  {
    id: 'greenland', name: 'Greenland',
    pts: [[-52, 60], [-42, 60], [-22, 71], [-18, 81], [-45, 83], [-65, 77], [-55, 68], [-52, 60]],
  },
  {
    id: 'south-america', name: 'South America',
    pts: [[-78, 9], [-71, 12], [-61, 10], [-50, 1], [-35, -6], [-39, -18], [-48, -28], [-57, -38], [-66, -49], [-70, -55], [-75, -47], [-72, -33], [-71, -18], [-81, -5], [-78, 9]],
  },
  {
    id: 'europe', name: 'Europe',
    pts: [[-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 55], [5, 60], [15, 69], [28, 71], [44, 67], [58, 68], [60, 52], [44, 44], [38, 45], [29, 41], [23, 37], [16, 38], [12, 44], [6, 43], [0, 39], [-6, 36], [-9, 37]],
  },
  {
    id: 'uk', name: 'British Isles',
    pts: [[-6, 50], [1, 51], [-1, 58], [-6, 57], [-6, 50]],
  },
  {
    id: 'africa', name: 'Africa',
    pts: [[-17, 15], [-12, 28], [-5, 36], [10, 37], [22, 32], [32, 31], [43, 12], [51, 12], [41, -1], [40, -15], [33, -26], [20, -35], [15, -26], [12, -12], [9, 4], [2, 6], [-8, 5], [-16, 11], [-17, 15]],
  },
  {
    id: 'madagascar', name: 'Madagascar',
    pts: [[44, -25], [47, -25], [50, -14], [47, -12], [44, -20], [44, -25]],
  },
  {
    id: 'asia', name: 'Asia',
    pts: [[27, 40], [36, 36], [35, 30], [43, 13], [59, 22], [56, 26], [62, 25], [68, 23], [77, 8], [85, 19], [90, 22], [97, 16], [103, 1], [104, 10], [109, 14], [108, 21], [120, 25], [122, 32], [119, 39], [127, 36], [131, 43], [141, 53], [161, 60], [178, 66], [160, 70], [125, 73], [95, 76], [70, 72], [60, 68], [58, 52], [48, 44], [38, 44], [27, 40]],
  },
  {
    id: 'japan', name: 'Japan',
    pts: [[130, 32], [136, 34], [141, 38], [145, 44], [140, 42], [135, 36], [130, 32]],
  },
  {
    id: 'indonesia', name: 'Maritime SE Asia',
    pts: [[96, 5], [105, -6], [116, -8], [118, 2], [109, 1], [104, -3], [96, 5]],
  },
  {
    id: 'australia', name: 'Australia',
    pts: [[114, -22], [122, -17], [131, -12], [137, -14], [142, -11], [150, -22], [153, -29], [148, -38], [138, -36], [129, -32], [116, -34], [114, -22]],
  },
  {
    id: 'nz', name: 'New Zealand',
    pts: [[167, -46], [173, -42], [178, -37], [174, -41], [167, -46]],
  },
  {
    id: 'antarctica', name: 'Antarctica',
    pts: [[-180, -72], [-120, -73], [-60, -64], [-40, -76], [20, -70], [90, -67], [150, -71], [180, -72], [180, -86], [-180, -86], [-180, -72]],
  },
];

export const WORLD_CONTINENTS = POLY_COORDS.map(c => ({
  id: c.id,
  name: c.name,
  d: c.pts
    .map(([lon, lat], i) => {
      const p = projectPoint(lat, lon);
      return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ') + ' Z',
}));

export const WORLD_PLACES: WorldPlace[] = [
  // ── South Asia & Pakistan Neighbours ────────────────────────────────────────
  {
    id: 'pakistan', name: 'Pakistan', kind: 'country', region: 'south-asia', continent: 'Asia',
    lat: 33.68, lon: 73.05, capital: 'Islamabad', currency: 'PKR', tag: 'Home · South Asia',
    summary: 'Crossroads of South Asia, Central Asia and the Middle East with ~1,046 km Arabian Sea coastline and high Karakoram–Himalayan peaks.',
    examRelevance: 'Borders India (E), China (NE, Khunjerab), Afghanistan (NW, Durand Line) and Iran (W).',
  },
  {
    id: 'karachi-gwadar', name: 'Gwadar & Makran Coast', kind: 'landmark', region: 'south-asia', continent: 'Asia',
    lat: 25.12, lon: 62.33, tag: 'Deep-sea port · CPEC',
    summary: 'Deep-water warm port on the Arabian Sea near the approach to the Strait of Hormuz.',
    examRelevance: 'Key maritime terminus linking China and landlocked Central Asia to Indian Ocean shipping lanes.',
  },
  {
    id: 'k2-karakoram', name: 'K2 · Karakoram Range', kind: 'landmark', region: 'south-asia', continent: 'Asia',
    lat: 35.88, lon: 76.51, tag: '8,611 m · 2nd highest',
    summary: 'Located in Gilgit-Baltistan along the Pakistan–China border amidst Siachen, Baltoro and Biafo glaciers.',
    examRelevance: 'Top physical-geography MCQ in Pak Studies & General Knowledge tests.',
  },
  {
    id: 'china', name: 'China', kind: 'country', region: 'east-asia', continent: 'Asia',
    lat: 39.9, lon: 116.4, capital: 'Beijing', currency: 'CNY', tag: 'East Asia · SCO',
    summary: 'Most populous East Asian economy and Pakistan’s northern neighbour via the Karakoram Highway.',
    examRelevance: 'Permanent UN Security Council member & flagship partner in CPEC / SCO.',
  },
  {
    id: 'india', name: 'India', kind: 'country', region: 'south-asia', continent: 'Asia',
    lat: 28.61, lon: 77.21, capital: 'New Delhi', currency: 'INR', tag: 'South Asia · SAARC',
    summary: 'Largest South Asian nation by area and population; shares eastern land borders and the 1960 Indus Waters framework.',
    examRelevance: 'Shares Eastern Rivers (Ravi, Beas, Sutlej) settlement under World Bank-brokered Indus Waters Treaty.',
  },
  {
    id: 'afghanistan', name: 'Afghanistan', kind: 'country', region: 'south-asia', continent: 'Asia',
    lat: 34.53, lon: 69.17, capital: 'Kabul', currency: 'AFN', tag: 'Landlocked · Khyber',
    summary: 'Landlocked mountainous state connecting South Asia and Central Asia across the Hindu Kush and Khyber/Chaman crossings.',
    examRelevance: 'Second-longest border with Pakistan (~2,611 km); 8th SAARC member (joined 2007).',
  },
  {
    id: 'bangladesh', name: 'Bangladesh', kind: 'country', region: 'south-asia', continent: 'Asia',
    lat: 23.81, lon: 90.41, capital: 'Dhaka', currency: 'BDT', tag: 'Bengal Delta · SAARC',
    summary: 'Sits on the world’s largest river delta (Ganges–Brahmaputra–Meghna) bordering the Bay of Bengal.',
    examRelevance: 'Host city (Dhaka) where SAARC was founded on 8 December 1985.',
  },
  {
    id: 'nepal-everest', name: 'Nepal · Mt. Everest', kind: 'country', region: 'south-asia', continent: 'Asia',
    lat: 27.72, lon: 85.32, capital: 'Kathmandu', currency: 'NPR', tag: '8,849 m · SAARC HQ',
    summary: 'Himalayan nation straddling the highest peak on Earth (Mt. Everest, 8,849 m) on its border with China.',
    examRelevance: 'Kathmandu hosts the permanent SAARC Secretariat.',
  },

  // ── Middle East & Strategic Chokepoints ─────────────────────────────────────
  {
    id: 'iran', name: 'Iran', kind: 'country', region: 'middle-east', continent: 'Asia',
    lat: 35.69, lon: 51.39, capital: 'Tehran', currency: 'IRR', tag: 'ECO HQ · Gulf',
    summary: 'Western neighbour of Pakistan stretching from the Caspian Sea to the Persian Gulf and Strait of Hormuz.',
    examRelevance: 'Tehran hosts the Economic Cooperation Organisation (ECO) headquarters; original RCD partner.',
  },
  {
    id: 'saudi-arabia', name: 'Saudi Arabia', kind: 'country', region: 'middle-east', continent: 'Asia',
    lat: 24.71, lon: 46.68, capital: 'Riyadh', currency: 'SAR', tag: 'Arabian Peninsula · OIC',
    summary: 'Largest state on the Arabian Peninsula between the Red Sea and Persian Gulf; home to Makkah and Madinah.',
    examRelevance: 'Jeddah hosts the OIC Permanent Secretariat; major source of diaspora remittances for Pakistan.',
  },
  {
    id: 'uae', name: 'United Arab Emirates', kind: 'country', region: 'middle-east', continent: 'Asia',
    lat: 24.45, lon: 54.38, capital: 'Abu Dhabi', currency: 'AED', tag: 'Gulf hub',
    summary: 'Federation of seven emirates along the southern Persian Gulf coast near the Strait of Hormuz.',
    examRelevance: 'Classic GK check: Abu Dhabi is the capital (Dubai is the largest commercial hub).',
  },
  {
    id: 'turkiye', name: 'Turkiye', kind: 'country', region: 'middle-east', continent: 'Europe / Asia',
    lat: 39.93, lon: 32.86, capital: 'Ankara', currency: 'TRY', tag: 'Transcontinental',
    summary: 'Bridges Asia (Anatolia) and Europe (Thrace) across the Bosphorus and Dardanelles Straits.',
    examRelevance: 'Ankara is the capital; founding RCD/ECO partner with Pakistan and Iran.',
  },
  {
    id: 'egypt', name: 'Egypt', kind: 'country', region: 'middle-east', continent: 'Africa / Asia',
    lat: 30.04, lon: 31.24, capital: 'Cairo', currency: 'EGP', tag: 'Nile · Suez Canal',
    summary: 'North African nation whose Sinai Peninsula extends into Asia and controls the Suez maritime artery.',
    examRelevance: 'Cairo hosts the Arab League HQ; Nile River empties northward into the Mediterranean.',
  },
  {
    id: 'strait-hormuz', name: 'Strait of Hormuz', kind: 'strait', region: 'middle-east', continent: 'Ocean / Strait',
    lat: 26.57, lon: 56.25, tag: 'Chokepoint · Persian Gulf',
    summary: 'Only sea passage from the Persian Gulf to the open Indian Ocean/Arabian Sea between Iran and Oman.',
    examRelevance: 'Handles roughly 20% of global petroleum/LNG transit; directly west of Gwadar.',
  },
  {
    id: 'suez-canal', name: 'Suez Canal', kind: 'strait', region: 'middle-east', continent: 'Ocean / Strait',
    lat: 30.58, lon: 32.27, tag: 'Sea-level canal · 1869',
    summary: '193 km artificial waterway linking Port Said (Mediterranean Sea) to Suez (Red Sea).',
    examRelevance: 'Cuts Europe–South Asia sea distance by avoiding the Cape of Good Hope.',
  },
  {
    id: 'bab-el-mandeb', name: 'Bab-el-Mandeb', kind: 'strait', region: 'middle-east', continent: 'Ocean / Strait',
    lat: 12.58, lon: 43.33, tag: 'Red Sea gateway',
    summary: 'Strait between Yemen (Arabia) and Djibouti/Eritrea (Horn of Africa) connecting the Red Sea to the Gulf of Aden.',
    examRelevance: 'Forms the southern gate of the Red Sea–Suez maritime corridor.',
  },

  // ── Europe ──────────────────────────────────────────────────────────────────
  {
    id: 'uk', name: 'United Kingdom', kind: 'country', region: 'europe', continent: 'Europe',
    lat: 51.51, lon: -0.13, capital: 'London', currency: 'GBP', tag: '0° Prime Meridian',
    summary: 'Island state off north-west Europe; Greenwich (London) defines 0° longitude and Coordinated Universal Time reference.',
    examRelevance: 'Permanent UNSC member; English Channel separates it from France.',
  },
  {
    id: 'france', name: 'France', kind: 'country', region: 'europe', continent: 'Europe',
    lat: 48.86, lon: 2.35, capital: 'Paris', currency: 'EUR', tag: 'UNESCO HQ · UNSC',
    summary: 'Western European republic spanning from the Atlantic/English Channel to the Mediterranean & Alps.',
    examRelevance: 'Paris hosts UNESCO HQ; permanent UN Security Council member.',
  },
  {
    id: 'germany', name: 'Germany', kind: 'country', region: 'europe', continent: 'Europe',
    lat: 52.52, lon: 13.4, capital: 'Berlin', currency: 'EUR', tag: 'Central Europe',
    summary: 'Largest economy in the European Union with major Rhine and Elbe river trade basins.',
    examRelevance: 'Key European industrial & engineering partner in global GK.',
  },
  {
    id: 'switzerland', name: 'Switzerland', kind: 'country', region: 'europe', continent: 'Europe',
    lat: 46.95, lon: 7.45, capital: 'Bern', currency: 'CHF', tag: 'Alps · UN Agencies',
    summary: 'Neutral Alpine republic; Bern is its capital while Geneva hosts WHO, WTO, ILO, CERN and Red Cross.',
    examRelevance: 'Common GK trap: Capital is Bern, NOT Geneva or Zurich.',
  },
  {
    id: 'netherlands', name: 'Netherlands', kind: 'country', region: 'europe', continent: 'Europe',
    lat: 52.37, lon: 4.9, capital: 'Amsterdam', currency: 'EUR', tag: 'ICJ · The Hague',
    summary: 'Low-lying North Sea nation famous for land reclamation (polders); The Hague serves as seat of the ICJ.',
    examRelevance: 'The International Court of Justice (only UN organ outside NYC) sits in The Hague.',
  },
  {
    id: 'russia', name: 'Russia', kind: 'country', region: 'europe', continent: 'Europe / Asia',
    lat: 55.76, lon: 37.62, capital: 'Moscow', currency: 'RUB', tag: 'Largest country · 11 TZs',
    summary: 'Largest sovereign country on Earth by land area (~17.1M km²), spanning 11 time zones across Eurasia.',
    examRelevance: 'Permanent UNSC & SCO member; contains Lake Baikal (world’s deepest freshwater lake).',
  },
  {
    id: 'strait-gibraltar', name: 'Strait of Gibraltar', kind: 'strait', region: 'europe', continent: 'Ocean / Strait',
    lat: 35.97, lon: -5.5, tag: 'Atlantic ↔ Mediterranean',
    summary: 'Narrow ~14 km strait between Spain (Europe) and Morocco (Africa) guarding the western exit of the Mediterranean.',
    examRelevance: 'Classic exam check pairing Spain and Morocco across Europe & Africa.',
  },
  {
    id: 'bosphorus', name: 'Bosphorus Strait', kind: 'strait', region: 'europe', continent: 'Ocean / Strait',
    lat: 41.12, lon: 29.08, tag: 'Black Sea ↔ Marmara',
    summary: 'Waterway through Istanbul dividing European and Asian Turkiye and linking the Black Sea to the Mediterranean.',
    examRelevance: 'Essential Eurasian maritime bottleneck.',
  },

  // ── East & Southeast Asia, Pacific ──────────────────────────────────────────
  {
    id: 'japan', name: 'Japan', kind: 'country', region: 'east-asia', continent: 'Asia',
    lat: 35.68, lon: 139.69, capital: 'Tokyo', currency: 'JPY', tag: 'Ring of Fire · Tech',
    summary: 'Four main island archipelago along the Pacific Ring of Fire; Tokyo is the world’s most populous metro area.',
    examRelevance: 'High volcanic & seismic zone due to Pacific plate subduction.',
  },
  {
    id: 'south-korea', name: 'South Korea', kind: 'country', region: 'east-asia', continent: 'Asia',
    lat: 37.57, lon: 126.98, capital: 'Seoul', currency: 'KRW', tag: 'East Asia · Tech',
    summary: 'Occupies the southern Korean Peninsula along the 38th parallel; global semiconductor and shipbuilding leader.',
    examRelevance: 'Often tested alongside capital Seoul and currency Won.',
  },
  {
    id: 'malaysia', name: 'Malaysia', kind: 'country', region: 'east-asia', continent: 'Asia',
    lat: 3.14, lon: 101.69, capital: 'Kuala Lumpur', currency: 'MYR', tag: 'ASEAN · Malacca',
    summary: 'Split between Peninsular Malaysia and Borneo along one of Earth’s busiest shipping corridors.',
    examRelevance: 'Co-borders the Strait of Malacca; founding ASEAN member.',
  },
  {
    id: 'indonesia', name: 'Indonesia', kind: 'country', region: 'east-asia', continent: 'Asia',
    lat: -6.21, lon: 106.85, capital: 'Jakarta', currency: 'IDR', tag: '17,000+ islands',
    summary: 'Largest archipelagic nation and most populous Muslim-majority state on the Equator; Jakarta hosts ASEAN HQ.',
    examRelevance: 'ASEAN Secretariat HQ in Jakarta; straddles the Equator between Indian and Pacific Oceans.',
  },
  {
    id: 'kazakhstan', name: 'Kazakhstan', kind: 'country', region: 'east-asia', continent: 'Asia',
    lat: 51.17, lon: 71.45, capital: 'Astana', currency: 'KZT', tag: 'Largest landlocked',
    summary: 'Transcontinental Central Asian steppe state bordering the Caspian Sea, China and Russia.',
    examRelevance: 'World’s largest landlocked country; Baikonur Cosmodrome lies in southern Kazakhstan.',
  },
  {
    id: 'strait-malacca', name: 'Strait of Malacca', kind: 'strait', region: 'east-asia', continent: 'Ocean / Strait',
    lat: 2.5, lon: 101.2, tag: 'Indian ↔ Pacific',
    summary: '800 km sea lane between Malaysia and Sumatra linking the Indian Ocean/Bay of Bengal to the South China Sea.',
    examRelevance: 'Critical chokepoint for East Asian oil & merchandise trade.',
  },
  {
    id: 'mariana-trench', name: 'Mariana Trench (Challenger Deep)', kind: 'landmark', region: 'east-asia', continent: 'Pacific Ocean',
    lat: 11.37, lon: 142.59, tag: '−10,935 m · Deepest point',
    summary: 'Deepest oceanic trench on Earth in the western Pacific Ocean where the Pacific Plate subducts under the Mariana Plate.',
    examRelevance: 'Deepest spot in all oceans — deeper than Mt. Everest is tall.',
  },

  // ── Americas ────────────────────────────────────────────────────────────────
  {
    id: 'usa', name: 'United States', kind: 'country', region: 'americas', continent: 'North America',
    lat: 38.91, lon: -77.04, capital: 'Washington, D.C.', currency: 'USD', tag: 'UN & IMF/WB HQs',
    summary: 'Federal republic spanning from Atlantic to Pacific plus Alaska & Hawaii.',
    examRelevance: 'Washington, D.C. hosts IMF & World Bank HQs; New York hosts UN HQ.',
  },
  {
    id: 'canada', name: 'Canada', kind: 'country', region: 'americas', continent: 'North America',
    lat: 45.42, lon: -75.7, capital: 'Ottawa', currency: 'CAD', tag: 'Longest coastline',
    summary: 'Second-largest country by total area; contains the world’s longest international land border (with USA) and longest coastline.',
    examRelevance: 'Trap check: Capital is Ottawa (not Toronto/Montreal).',
  },
  {
    id: 'brazil', name: 'Brazil', kind: 'country', region: 'americas', continent: 'South America',
    lat: -15.79, lon: -47.88, capital: 'Brasília', currency: 'BRL', tag: 'Amazon · BRICS',
    summary: 'Largest South American nation; encompasses most of the Amazon Basin rainforest (~20% of global river water discharge).',
    examRelevance: 'Capital is Brasília (planned inland capital); hosts Amazon rainforest.',
  },
  {
    id: 'panama-canal', name: 'Panama Canal', kind: 'strait', region: 'americas', continent: 'Ocean / Strait',
    lat: 9.08, lon: -79.68, tag: 'Atlantic ↔ Pacific · 1914',
    summary: '82 km lock-system canal cutting across the Isthmus of Panama between North and South America.',
    examRelevance: 'Uses freshwater Gatun Lake locks rather than sea level like Suez.',
  },

  // ── Africa & Oceania ────────────────────────────────────────────────────────
  {
    id: 'nigeria', name: 'Nigeria', kind: 'country', region: 'africa-oceania', continent: 'Africa',
    lat: 9.08, lon: 7.4, capital: 'Abuja', currency: 'NGN', tag: 'West Africa · OIC',
    summary: 'Most populous nation in Africa and major Gulf of Guinea energy producer.',
    examRelevance: 'Capital shifted from Lagos to planned central city Abuja in 1991.',
  },
  {
    id: 'kenya', name: 'Kenya', kind: 'country', region: 'africa-oceania', continent: 'Africa',
    lat: -1.29, lon: 36.82, capital: 'Nairobi', currency: 'KES', tag: 'Equator · UNEP HQ',
    summary: 'East African highland nation on the Indian Ocean coast astride the Great Rift Valley and Equator.',
    examRelevance: 'Nairobi hosts UNEP (UN Environment Programme) — rare UN HQ in the Global South.',
  },
  {
    id: 'south-africa', name: 'South Africa', kind: 'country', region: 'africa-oceania', continent: 'Africa',
    lat: -25.75, lon: 28.19, capital: 'Pretoria (exec.), Cape Town (leg.), Bloemfontein (jud.)', currency: 'ZAR', tag: 'Cape of Good Hope',
    summary: 'Southern tip of Africa where Atlantic and Indian Ocean waters meet near Cape Agulhas / Cape of Good Hope.',
    examRelevance: 'Historic sea route between Europe and India/South Asia prior to Suez Canal.',
  },
  {
    id: 'nile-basin', name: 'Nile River Basin', kind: 'landmark', region: 'africa-oceania', continent: 'Africa',
    lat: 15.6, lon: 32.55, tag: '~6,650 km · Longest river',
    summary: 'Flows northward from Lake Victoria (White Nile) & Ethiopian Highlands (Blue Nile, meeting at Khartoum) into the Mediterranean.',
    examRelevance: 'Flows south-to-north through 11 African countries.',
  },
  {
    id: 'australia', name: 'Australia', kind: 'country', region: 'africa-oceania', continent: 'Oceania',
    lat: -35.28, lon: 149.13, capital: 'Canberra', currency: 'AUD', tag: 'Island Continent',
    summary: 'Smallest continent and 6th-largest country on Earth; surrounded by the Indian and Pacific Oceans.',
    examRelevance: 'Great Barrier Reef lies off its north-east coast; capital is Canberra.',
  },
  {
    id: 'new-zealand', name: 'New Zealand', kind: 'country', region: 'africa-oceania', continent: 'Oceania',
    lat: -41.29, lon: 174.78, capital: 'Wellington', currency: 'NZD', tag: 'Southernmost capital',
    summary: 'North and South Islands in the south-western Pacific east of the Tasman Sea.',
    examRelevance: 'Wellington (~41°S) is the world’s southernmost capital of a sovereign state.',
  },
];

import { X6_WORLD_PLACES } from '../expansions/expansionAllSections';
import { X7_WORLD_PLACES } from '../expansions/expansionAllSections2';
import { X8_WORLD_PLACES } from '../expansions/expansionAllSections3';
import { X9_WORLD_PLACES } from '../expansions/expansionAllSections4';
import { X10_WORLD_PLACES } from '../expansions/expansionAllSections5';
import { X11_WORLD_PLACES } from '../expansions/expansionAllSections6';
import { X12_WORLD_PLACES } from '../expansions/expansionAllSections7';
import { X13_WORLD_PLACES } from '../expansions/expansionAllSections8';
import { X14_WORLD_PLACES } from '../expansions/expansionAllSections9';
import { X19_WORLD_PLACES } from '../expansions/expansionV1154Nexus';
import { ALL_WORLD_COUNTRY_PLACES } from './worldCountries';
for (const p of [...X6_WORLD_PLACES, ...X7_WORLD_PLACES, ...X8_WORLD_PLACES, ...X9_WORLD_PLACES, ...X10_WORLD_PLACES, ...X11_WORLD_PLACES, ...X12_WORLD_PLACES, ...X13_WORLD_PLACES, ...X14_WORLD_PLACES, ...X19_WORLD_PLACES, ...ALL_WORLD_COUNTRY_PLACES]) {
  if (!WORLD_PLACES.some(y => y.id === p.id || y.name.toLowerCase() === p.name.toLowerCase())) WORLD_PLACES.push(p);
}
