// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · OFFLINE WORLD FLAGS (SVG SPECS) & GLOBAL NATURE ATLAS
// ═════════════════════════════════════════════════════════════════════════════
import type { WorldRegionId } from './worldMap';

export interface WorldFlagSpec {
  id: string;
  country: string;
  region: string;
  capital: string;
  symbolism: string;
  type:
    | 'pakistan'
    | 'turkiye'
    | 'saudi'
    | 'japan'
    | 'bd'
    | 'switzerland'
    | 'uk'
    | 'usa'
    | 'china'
    | 'brazil'
    | 'canada'
    | 'australia'
    | 'nz'
    | 'tri-v'
    | 'tri-h'
    | 'bi-h'
    | 'uae'
    | 'india'
    | 'south-africa'
    | 'egypt'
    | 'iran'
    | 'south-korea'
    | 'malaysia'
    | 'palestine'
    | 'qatar'
    | 'nordic'
    | 'greece';
  colors: [string, string, string?, string?];
}

export const WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'pakistan', country: 'Pakistan', region: 'South Asia', capital: 'Islamabad', type: 'pakistan', colors: ['#01411C', '#FFFFFF'], symbolism: 'White stripe represents minorities; green represents Muslim majority; crescent stands for progress and the five-pointed star for light and knowledge.' },
  { id: 'turkiye', country: 'Turkiye', region: 'Middle East / Europe', capital: 'Ankara', type: 'turkiye', colors: ['#E30A17', '#FFFFFF'], symbolism: 'Crimson field with white star and crescent adopted officially by the Republic in 1936.' },
  { id: 'saudi-arabia', country: 'Saudi Arabia', region: 'Middle East', capital: 'Riyadh', type: 'saudi', colors: ['#006C35', '#FFFFFF'], symbolism: 'Green banner bearing white Arabic calligraphy and a sword beneath it symbolising justice.' },
  { id: 'uae', country: 'United Arab Emirates', region: 'Middle East', capital: 'Abu Dhabi', type: 'uae', colors: ['#FF0000', '#00732F', '#FFFFFF', '#000000'], symbolism: 'Pan-Arab colours red, green, white, and black adopted on federation in 1971.' },
  { id: 'iran', country: 'Iran', region: 'Middle East', capital: 'Tehran', type: 'iran', colors: ['#239F40', '#FFFFFF', '#DA0000'], symbolism: 'Green–white–red tricolour representing growth, peace and courage with a central red emblem.' },
  { id: 'egypt', country: 'Egypt', region: 'Africa / Middle East', capital: 'Cairo', type: 'egypt', colors: ['#CE1126', '#FFFFFF', '#000000', '#C09300'], symbolism: 'Red, white and black horizontal bands with the golden Eagle of Saladin at the centre.' },
  { id: 'china', country: 'China', region: 'East Asia', capital: 'Beijing', type: 'china', colors: ['#EE1C25', '#FFFF00'], symbolism: 'Crimson field with one large gold star flanked by four smaller stars in the upper canton.' },
  { id: 'japan', country: 'Japan', region: 'East Asia', capital: 'Tokyo', type: 'japan', colors: ['#FFFFFF', '#BC002D'], symbolism: 'Nisshōki (“flag of the sun”) featuring a crimson disc centred on white.' },
  { id: 'south-korea', country: 'South Korea', region: 'East Asia', capital: 'Seoul', type: 'south-korea', colors: ['#FFFFFF', '#CD2E3A', '#0047A0', '#000000'], symbolism: 'Taegeukgi: central red–blue Yin–Yang symbol surrounded by four black trigrams.' },
  { id: 'india', country: 'India', region: 'South Asia', capital: 'New Delhi', type: 'india', colors: ['#FF9933', '#FFFFFF', '#138808', '#000080'], symbolism: 'Saffron, white and green bands with the navy 24-spoke Ashoka Chakra wheel.' },
  { id: 'bangladesh', country: 'Bangladesh', region: 'South Asia', capital: 'Dhaka', type: 'bd', colors: ['#006A4E', '#F42A41'], symbolism: 'Bottle-green field symbolising lush land with an off-centre red rising sun disc.' },
  { id: 'indonesia', country: 'Indonesia', region: 'Southeast Asia', capital: 'Jakarta', type: 'bi-h', colors: ['#FF0000', '#FFFFFF'], symbolism: 'Sang Saka Merah-Putih: upper red bar (courage) above lower white bar (purity).' },
  { id: 'malaysia', country: 'Malaysia', region: 'Southeast Asia', capital: 'Kuala Lumpur', type: 'malaysia', colors: ['#CC0001', '#FFFFFF', '#010066', '#FFCC00'], symbolism: 'Alternating red and white stripes with a blue canton containing a golden crescent and 14-point star.' },
  { id: 'uk', country: 'United Kingdom', region: 'Europe', capital: 'London', type: 'uk', colors: ['#012169', '#FFFFFF', '#C8102E'], symbolism: 'Union Jack combining crosses of St George, St Andrew and St Patrick.' },
  { id: 'france', country: 'France', region: 'Europe', capital: 'Paris', type: 'tri-v', colors: ['#0055A4', '#FFFFFF', '#EF4135'], symbolism: 'Iconic blue, white and red vertical tricolour (1794).' },
  { id: 'germany', country: 'Germany', region: 'Europe', capital: 'Berlin', type: 'tri-h', colors: ['#000000', '#DD0000', '#FFCE00'], symbolism: 'Black, red and gold horizontal tricolour representing democratic unity.' },
  { id: 'italy', country: 'Italy', region: 'Europe', capital: 'Rome', type: 'tri-v', colors: ['#009246', '#FFFFFF', '#CE2B37'], symbolism: 'Il Tricolore: emerald green, white and crimson vertical bands.' },
  { id: 'switzerland', country: 'Switzerland', region: 'Europe', capital: 'Bern', type: 'switzerland', colors: ['#DA291C', '#FFFFFF'], symbolism: 'Bold red field with an equilateral white cross in the centre.' },
  { id: 'netherlands', country: 'Netherlands', region: 'Europe', capital: 'Amsterdam', type: 'tri-h', colors: ['#AE1C28', '#FFFFFF', '#21468B'], symbolism: 'Red, white and cobalt blue horizontal tricolour — one of the oldest tricolours in continuous use.' },
  { id: 'russia', country: 'Russia', region: 'Europe / Asia', capital: 'Moscow', type: 'tri-h', colors: ['#FFFFFF', '#0039A6', '#D52B1E'], symbolism: 'White, blue and red horizontal bands.' },
  { id: 'ukraine', country: 'Ukraine', region: 'Europe', capital: 'Kyiv', type: 'bi-h', colors: ['#0057B7', '#FFD700'], symbolism: 'Blue sky above golden wheat fields.' },
  { id: 'usa', country: 'United States', region: 'North America', capital: 'Washington, D.C.', type: 'usa', colors: ['#B22234', '#FFFFFF', '#3C3B6E'], symbolism: '13 stripes for the founding colonies and white stars on a blue canton.' },
  { id: 'canada', country: 'Canada', region: 'North America', capital: 'Ottawa', type: 'canada', colors: ['#FF0000', '#FFFFFF'], symbolism: 'Crimson vertical sides framing a white square bearing a red 11-point maple leaf motif.' },
  { id: 'brazil', country: 'Brazil', region: 'South America', capital: 'Brasília', type: 'brazil', colors: ['#009C3B', '#FFDF00', '#002776', '#FFFFFF'], symbolism: 'Green rainforest field, yellow gold diamond and blue starry sky globe.' },
  { id: 'nigeria', country: 'Nigeria', region: 'Africa', capital: 'Abuja', type: 'tri-v', colors: ['#008751', '#FFFFFF', '#008751'], symbolism: 'Green bands for agriculture framing white for peace and unity.' },
  { id: 'south-africa', country: 'South Africa', region: 'Africa', capital: 'Pretoria (exec.), Cape Town (leg.), Bloemfontein (jud.)', type: 'south-africa', colors: ['#E03C31', '#007749', '#001489', '#FFB81C'], symbolism: 'Six-colour Y-shaped design symbolising diverse peoples converging along one path.' },
  { id: 'australia', country: 'Australia', region: 'Oceania', capital: 'Canberra', type: 'australia', colors: ['#00008B', '#FFFFFF', '#FF0000'], symbolism: 'Blue Ensign featuring the Union canton, Commonwealth Star, and Southern Cross constellation.' },
  { id: 'new-zealand', country: 'New Zealand', region: 'Oceania', capital: 'Wellington', type: 'nz', colors: ['#00247D', '#FFFFFF', '#CC142B'], symbolism: 'Southern Cross represented by four red white-bordered five-pointed stars on dark blue.' },
];

export type NatureKind = 'animal' | 'fruit' | 'tree';

export interface WorldNatureEntry {
  id: string;
  name: string;
  kind: NatureKind;
  lat: number;
  lon: number;
  region: Exclude<WorldRegionId, 'world'>;
  biome: string;
  regionsSummary: string;
  note: string;
}

export const WORLD_NATURE: WorldNatureEntry[] = [
  // ── Animals ─────────────────────────────────────────────────────────────────
  {
    id: 'nat-markhor', name: 'Markhor (Pakistan National Animal)', kind: 'animal',
    lat: 35.9, lon: 74.3, region: 'south-asia', biome: 'Alpine Cliffs & Mountain Scrub',
    regionsSummary: 'Northern Pakistan (Gilgit-Baltistan, Chitral), Afghanistan, Tajikistan',
    note: 'Famous spiral-horned wild goat thriving on steep Karakoram and Hindu Kush ridges.',
  },
  {
    id: 'nat-snow-leopard', name: 'Snow Leopard', kind: 'animal',
    lat: 36.2, lon: 76.0, region: 'south-asia', biome: 'High Himalayas & Karakoram Alpine',
    regionsSummary: 'Pakistan northern mountains, China (Tibet/Xinjiang), Kyrgyzstan, Nepal, Mongolia',
    note: 'Elusive high-altitude predator adapted to 3,000–5,000 m snowy slopes.',
  },
  {
    id: 'nat-indus-dolphin', name: 'Indus River Dolphin (Bhulan)', kind: 'animal',
    lat: 27.7, lon: 68.8, region: 'south-asia', biome: 'Freshwater Riverine',
    regionsSummary: 'Lower Indus River (Guddu to Sukkur Barrage, Sindh & Punjab)',
    note: 'Blind freshwater dolphin relying entirely on echolocation in silt-rich Indus waters.',
  },
  {
    id: 'nat-giant-panda', name: 'Giant Panda', kind: 'animal',
    lat: 30.8, lon: 103.4, region: 'east-asia', biome: 'Temperate Bamboo Mountain Forests',
    regionsSummary: 'Sichuan, Shaanxi & Gansu provinces, central China',
    note: 'Bamboo makes up over 95% of a wild giant panda’s daily diet.',
  },
  {
    id: 'nat-bengal-tiger', name: 'Bengal Tiger', kind: 'animal',
    lat: 22.0, lon: 89.2, region: 'south-asia', biome: 'Mangrove Delta & Moist Forest',
    regionsSummary: 'Sundarbans mangrove delta (Bangladesh/India), Nepal & Bhutan Terai',
    note: 'Largest surviving wild tiger subspecies; skilled swimmer across tidal estuaries.',
  },
  {
    id: 'nat-arabian-oryx', name: 'Arabian Oryx', kind: 'animal',
    lat: 21.5, lon: 55.2, region: 'middle-east', biome: 'Gravel & Sand Desert',
    regionsSummary: 'Oman, Saudi Arabia, UAE & Jordan reserves',
    note: 'Bright white coat reflects harsh desert sunlight; flagship conservation recovery story.',
  },
  {
    id: 'nat-african-lion', name: 'African Savanna Lion & Giraffe', kind: 'animal',
    lat: -2.3, lon: 34.8, region: 'africa-oceania', biome: 'Tropical Savanna Grasslands',
    regionsSummary: 'Serengeti / Maasai Mara (Tanzania, Kenya), Botswana & South Africa',
    note: 'Open acacia grasslands sustain large herbivore herds and social apex predators.',
  },
  {
    id: 'nat-kangaroo', name: 'Red Kangaroo & Koala', kind: 'animal',
    lat: -26.0, lon: 138.0, region: 'africa-oceania', biome: 'Arid Outback & Eucalyptus Woodland',
    regionsSummary: 'Mainland Australia (interior outback & eastern eucalyptus forests)',
    note: 'Iconic marsupials that evolved in long-term continental isolation.',
  },
  {
    id: 'nat-jaguar', name: 'Jaguar & Scarlet Macaw', kind: 'animal',
    lat: -3.5, lon: -62.0, region: 'americas', biome: 'Tropical Rainforest Basin',
    regionsSummary: 'Amazon Basin (Brazil, Peru, Colombia) & Pantanal wetlands',
    note: 'The Amazon holds roughly 10% of Earth’s known biodiversity.',
  },
  {
    id: 'nat-penguin', name: 'Emperor Penguin', kind: 'animal',
    lat: -74.0, lon: 15.0, region: 'africa-oceania', biome: 'Polar Pack Ice',
    regionsSummary: 'Antarctic coastal ice shelves exclusively (Southern Hemisphere)',
    note: 'Largest living penguin species; breeds through the Antarctic winter.',
  },
  {
    id: 'nat-bald-eagle', name: 'Bald Eagle & Grizzly Bear', kind: 'animal',
    lat: 56.0, lon: -125.0, region: 'americas', biome: 'Temperate Rainforest & Boreal Rivers',
    regionsSummary: 'Canada, Alaska & Pacific Northwest (North America)',
    note: 'Concentrated around coastal salmon-spawning river basins.',
  },

  // ── Fruits & Crops ──────────────────────────────────────────────────────────
  {
    id: 'nat-mango', name: 'Sindhri & Chaunsa Mango', kind: 'fruit',
    lat: 29.5, lon: 71.2, region: 'south-asia', biome: 'Subtropical Alluvial Plains',
    regionsSummary: 'Multan & Rahim Yar Khan (Punjab), Mirpurkhas (Sindh), South Asia',
    note: 'Warm alluvial Indus plains produce world-renowned aromatic mango varieties each summer.',
  },
  {
    id: 'nat-apricot', name: 'Hunza Apricot & Mulberry', kind: 'fruit',
    lat: 36.3, lon: 74.6, region: 'south-asia', biome: 'Cold Arid Mountain Valleys',
    regionsSummary: 'Hunza, Nagar, Skardu (Gilgit-Baltistan) & Central Asian valleys',
    note: 'Sun-dried on rooftops into nutrient-rich winter staples across high Karakoram villages.',
  },
  {
    id: 'nat-date-palm', name: 'Date Palm (Khajoor)', kind: 'fruit',
    lat: 26.9, lon: 64.1, region: 'middle-east', biome: 'Desert Oases & Warm Arid Plains',
    regionsSummary: 'Panjgur & Turbat (Balochistan), Khairpur (Sindh), Saudi Arabia, Iraq, Egypt',
    note: 'Thrives where roots tap groundwater under intense heat (“feet in water, head in fire”).',
  },
  {
    id: 'nat-olive', name: 'Mediterranean Olive', kind: 'fruit',
    lat: 38.0, lon: -4.0, region: 'europe', biome: 'Mediterranean Scrub',
    regionsSummary: 'Spain, Italy, Greece, Turkiye & Syria (plus new plantations in Potohar, Pakistan)',
    note: 'Dry summers and mild winters yield olive fruit and cold-pressed oil.',
  },
  {
    id: 'nat-cacao', name: 'Cacao (Chocolate Bean)', kind: 'fruit',
    lat: 6.5, lon: -3.5, region: 'africa-oceania', biome: 'Humid Equatorial Belt (±20° Lat)',
    regionsSummary: 'Native to Amazon basin; most grown today in Côte d’Ivoire, Ghana, Indonesia & Brazil',
    note: 'Shade-loving understory tree producing pods directly on its trunk.',
  },
  {
    id: 'nat-coffee', name: 'Arabica & Robusta Coffee', kind: 'fruit',
    lat: 8.5, lon: 39.0, region: 'africa-oceania', biome: 'Tropical Highlands (Coffee Belt)',
    regionsSummary: 'Originates in Ethiopia; major belts in Brazil, Colombia, Vietnam & Kenya highlands',
    note: 'Grown mainly between the Tropics of Cancer and Capricorn at moderate altitudes.',
  },
  {
    id: 'nat-kiwi', name: 'Kiwifruit & Pomegranate', kind: 'fruit',
    lat: 31.5, lon: 112.0, region: 'east-asia', biome: 'Subtropical Foothills',
    regionsSummary: 'Kiwi native to China (major grower New Zealand/China); Pomegranate flourishes in Balochistan/Iran',
    note: 'Vitamin-C-rich vine berry originally called the Chinese gooseberry.',
  },
  {
    id: 'nat-durian', name: 'Durian & Mangosteen', kind: 'fruit',
    lat: 4.2, lon: 102.2, region: 'east-asia', biome: 'Equatorial Maritime Tropics',
    regionsSummary: 'Malaysia, Thailand, Indonesia & southern Philippines',
    note: 'Known in Southeast Asia as the “King of Fruits” across warm humid lowlands.',
  },

  // ── Trees & Forests ─────────────────────────────────────────────────────────
  {
    id: 'nat-deodar', name: 'Deodar Cedar (National Tree of Pakistan)', kind: 'tree',
    lat: 34.8, lon: 73.5, region: 'south-asia', biome: 'Montane Conifer Forest',
    regionsSummary: 'Western Himalayas & Hindu Kush (Swat, Dir, Hazara, Azad Kashmir, Chitral)',
    note: 'Rot-resistant aromatic timber revered in alpine architecture; grows at 1,500–3,200 m.',
  },
  {
    id: 'nat-mangrove', name: 'Coastal Mangrove Forest', kind: 'tree',
    lat: 24.4, lon: 67.6, region: 'south-asia', biome: 'Tidal Estuaries & Deltas',
    regionsSummary: 'Indus Delta (Sindh coast), Sundarbans (Bangladesh) & SE Asian coastlines',
    note: 'Salt-tolerant root forests buffering cyclones, filtering water and sheltering fish nurseries.',
  },
  {
    id: 'nat-baobab', name: 'African Baobab Tree', kind: 'tree',
    lat: -19.5, lon: 44.5, region: 'africa-oceania', biome: 'Dry Savanna & Madagascar',
    regionsSummary: 'Madagascar (6 endemic species) & sub-Saharan African savannas',
    note: 'Bottle-shaped trunks store tens of thousands of litres of water across dry seasons.',
  },
  {
    id: 'nat-sakura', name: 'Sakura (Japanese Cherry Blossom)', kind: 'tree',
    lat: 35.0, lon: 135.8, region: 'east-asia', biome: 'Temperate Deciduous East Asia',
    regionsSummary: 'Japan islands & Korean Peninsula',
    note: 'Spring bloom forecasts sweep south-to-north across Japan each March–April.',
  },
  {
    id: 'nat-sequoia', name: 'Giant Sequoia & Coastal Redwood', kind: 'tree',
    lat: 37.2, lon: -118.8, region: 'americas', biome: 'Foggy Sierra / Pacific Slope',
    regionsSummary: 'California Sierra Nevada & northern California coast, USA',
    note: 'Largest and tallest living trees on Earth, living over 3,000 years.',
  },
  {
    id: 'nat-maple', name: 'Sugar Maple', kind: 'tree',
    lat: 45.8, lon: -74.0, region: 'americas', biome: 'North-Eastern Broadleaf Forest',
    regionsSummary: 'Eastern Canada (Quebec/Ontario) & north-eastern United States',
    note: 'Famous for crimson autumn foliage, hardwood timber and spring maple sap.',
  },
  {
    id: 'nat-eucalyptus', name: 'Eucalyptus Gum Forests', kind: 'tree',
    lat: -33.5, lon: 149.5, region: 'africa-oceania', biome: 'Sclerophyll Woodland',
    regionsSummary: 'Dominates >75% of Australian native forests (adapted worldwide including Pakistan plains)',
    note: 'Deep roots and aromatic oil-rich leaves resist seasonal drought and regenerate quickly.',
  },
];

import { X6_WORLD_FLAGS, X6_WORLD_NATURE } from '../expansions/expansionAllSections';
import { X7_WORLD_FLAGS, X7_WORLD_NATURE } from '../expansions/expansionAllSections2';
import { X8_WORLD_FLAGS, X8_WORLD_NATURE } from '../expansions/expansionAllSections3';
import { X9_WORLD_FLAGS, X9_WORLD_NATURE } from '../expansions/expansionAllSections4';
import { X10_WORLD_FLAGS, X10_WORLD_NATURE } from '../expansions/expansionAllSections5';
import { X11_WORLD_FLAGS, X11_WORLD_NATURE } from '../expansions/expansionAllSections6';
import { X12_WORLD_FLAGS, X12_WORLD_NATURE } from '../expansions/expansionAllSections7';
import { X13_WORLD_FLAGS, X13_WORLD_NATURE } from '../expansions/expansionAllSections8';
import { X14_WORLD_FLAGS, X14_WORLD_NATURE } from '../expansions/expansionAllSections9';
import { X19_WORLD_FLAGS, X19_WORLD_NATURE } from '../expansions/expansionV1154Nexus';
for (const f of [...X6_WORLD_FLAGS, ...X7_WORLD_FLAGS, ...X8_WORLD_FLAGS, ...X9_WORLD_FLAGS, ...X10_WORLD_FLAGS, ...X11_WORLD_FLAGS, ...X12_WORLD_FLAGS, ...X13_WORLD_FLAGS, ...X14_WORLD_FLAGS, ...X19_WORLD_FLAGS]) {
  if (!WORLD_FLAGS.some(y => y.id === f.id)) WORLD_FLAGS.push(f);
}
for (const n of [...X6_WORLD_NATURE, ...X7_WORLD_NATURE, ...X8_WORLD_NATURE, ...X9_WORLD_NATURE, ...X10_WORLD_NATURE, ...X11_WORLD_NATURE, ...X12_WORLD_NATURE, ...X13_WORLD_NATURE, ...X14_WORLD_NATURE, ...X19_WORLD_NATURE]) {
  if (!WORLD_NATURE.some(y => y.id === n.id)) WORLD_NATURE.push(n);
}
