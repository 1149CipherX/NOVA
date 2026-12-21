// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · GENERAL KNOWLEDGE — Pakistan & World GK, Capitals, Organisations
// ═════════════════════════════════════════════════════════════════════════════
// Offline study encyclopedia for board, entry-test and everyday literacy.

export type GKCategory =
  | 'Pakistan GK'
  | 'World Geography'
  | 'Organisations'
  | 'Science & Space'
  | 'History & Milestones'
  | 'Honours & Records';

export interface GkEntry {
  id: string;
  cat: GKCategory;
  q: string;
  a: string;
  examTip: string;
  tags: string[];
}

export interface GkCapital {
  country: string;
  capital: string;
  currency: string;
  region: 'Asia' | 'Middle East' | 'Europe' | 'Africa' | 'Americas' | 'Oceania';
  note?: string;
}

export interface GkMcq {
  cat: GKCategory;
  q: string;
  o: string[];
  a: number;
  why: string;
}

export const GK_ITEMS: GkEntry[] = [
  // ── Pakistan GK ─────────────────────────────────────────────────────────────
  {
    id: 'pk-k2', cat: 'Pakistan GK',
    q: 'Highest peak of Pakistan (and second highest in the world)',
    a: 'K2 (Mount Godwin-Austen / Chhogori) in the Karakoram Range, Gilgit-Baltistan — 8,611 m (28,251 ft).',
    examTip: 'Remember: Everest (Nepal/China, 8,849 m) is 1st; K2 (Karakoram, Pakistan/China border) is 2nd; Nanga Parbat (8,126 m, Western Himalayas) is 9th globally and known as the “Killer Mountain”.',
    tags: ['karakoram', 'k2', 'peaks', 'gilgit'],
  },
  {
    id: 'pk-glaciers', cat: 'Pakistan GK',
    q: 'Longest glacier in Pakistan (outside polar regions)',
    a: 'Siachen Glacier (~76 km) in the eastern Karakoram, followed closely by Biafo (67 km) and Baltoro (63 km).',
    examTip: 'Northern Pakistan contains over 7,000 glaciers — the largest concentration of glacial ice outside the polar regions (the “Third Pole”).',
    tags: ['siachen', 'baltoro', 'biafo', 'glacier'],
  },
  {
    id: 'pk-passes', cat: 'Pakistan GK',
    q: 'Major mountain passes of Pakistan and what they connect',
    a: 'Khunjerab Pass (4,693 m): Pakistan–China (Karakoram Highway); Khyber Pass: Peshawar–Kabul; Bolan Pass: Quetta–Sibi/Iran corridor; Lowari Pass: Dir–Chitral; Babusar Pass: Kaghan Valley–Chilas.',
    examTip: 'Khunjerab is the highest paved international border crossing in the world along the Karakoram Highway (CPEC corridor).',
    tags: ['passes', 'khunjerab', 'khyber', 'bolan', 'cpec'],
  },
  {
    id: 'pk-indus', cat: 'Pakistan GK',
    q: 'Indus River system & the Indus Waters Treaty (1960)',
    a: 'Under the 1960 treaty brokered by the World Bank in Karachi, Pakistan received exclusive control over the three Western Rivers (Indus, Jhelum, Chenab) while India received the Eastern Rivers (Ravi, Beas, Sutlej).',
    examTip: 'Remember W = JCI (Western: Jhelum, Chenab, Indus) belong to Pakistan; E = RBS (Eastern: Ravi, Beas, Sutlej). Headworks link canals connect them.',
    tags: ['indus', 'rivers', 'treaty', 'water'],
  },
  {
    id: 'pk-dams', cat: 'Pakistan GK',
    q: 'Largest dams and barrages in Pakistan',
    a: 'Tarbela Dam (on Indus River, KP — world’s largest earth-filled dam by structural volume); Mangla Dam (on Jhelum River, Azad Kashmir); Warsak Dam (Kabul River); Sukkur Barrage (largest irrigation barrage, Sindh); Guddu, Taunsa & Kotri Barrages.',
    examTip: 'Always match Tarbela → Indus and Mangla → Jhelum — frequently swapped in MCQs.',
    tags: ['tarbela', 'mangla', 'sukkur', 'dams', 'energy'],
  },
  {
    id: 'pk-borders', cat: 'Pakistan GK',
    q: 'Four countries sharing a land border with Pakistan + coastline length',
    a: 'Iran (~909 km west), Afghanistan (~2,611 km north-west, Durand Line), China (~599 km north-east), India (~3,323 km east), plus ~1,046 km coastline along the Arabian Sea.',
    examTip: 'Longest border: India (~3,323 km including LoC/Working Boundary), then Afghanistan, Iran, and shortest border with China (~599 km).',
    tags: ['borders', 'geography', 'arabian sea', 'coastline'],
  },
  {
    id: 'pk-constitutions', cat: 'Pakistan GK',
    q: 'Three constitutions of Pakistan & key dates',
    a: '1st Constitution: 23 March 1956 (Islamic Republic declared); 2nd Constitution: 8 June 1962 (presidential system); 3rd Constitution: 14 August 1973 (bicameral parliamentary system — National Assembly + Senate).',
    examTip: 'Objectives Resolution was passed on 12 March 1949 and became a substantive part of the 1973 Constitution (Article 2A).',
    tags: ['constitution', '1956', '1962', '1973', 'objectives resolution'],
  },
  {
    id: 'pk-deserts', cat: 'Pakistan GK',
    q: 'Five major deserts of Pakistan',
    a: 'Thar (eastern Sindh), Cholistan / Rohi (southern Punjab), Thal (between Indus & Jhelum in Punjab), Kharan (south-western Balochistan), and Katpana / Cold Desert (Skardu, Gilgit-Baltistan).',
    examTip: 'Katpana Desert near Skardu at ~2,226 m elevation is famous as one of the highest cold deserts in the world.',
    tags: ['deserts', 'thar', 'cholistan', 'thal', 'katpana'],
  },
  {
    id: 'pk-unesco', cat: 'Pakistan GK',
    q: 'Six UNESCO World Heritage Sites in Pakistan',
    a: '1) Mohenjo-daro (Sindh); 2) Taxila (Punjab); 3) Takht-i-Bahi & Sahr-i-Bahlol (KP); 4) Historical Monuments at Makli, Thatta (Sindh); 5) Fort & Shalamar Gardens, Lahore (Punjab); 6) Rohtas Fort near Jhelum (Punjab).',
    examTip: 'Notice all 6 are cultural sites; Mohenjo-daro & Taxila are prime Indus Valley and Gandhara civilisational landmarks.',
    tags: ['unesco', 'mohenjo-daro', 'taxila', 'rohtas', 'lahore'],
  },
  {
    id: 'pk-nishan', cat: 'Pakistan GK',
    q: 'Pakistan’s highest military and civil awards',
    a: 'Highest military gallantry award: Nishan-e-Haider (11 recipients, first conferred on Capt. Raja Muhammad Sarwar Shaheed in 1948). Highest civil award: Nishan-e-Pakistan.',
    examTip: 'Eleven recipients include Capt. Sarwar, Maj. Tufail, Maj. Aziz Bhatti, Maj. Shabbir Sharif, Pilot Officer Rashid Minhas, Maj. Akram, Sowar M. Hussain, Lance Naik M. Mahfuz, Capt. Karnal Sher Khan, Havildar Lalak Jan, and Naik Saif Ali Janjua (Hilal-e-Kashmir equivalent).',
    tags: ['awards', 'nishan-e-haider', 'history'],
  },

  // ── World Geography ─────────────────────────────────────────────────────────
  {
    id: 'wg-continents', cat: 'World Geography',
    q: 'Seven continents ordered from largest to smallest by area',
    a: 'Asia (~44.6M km²) > Africa > North America > South America > Antarctica > Europe > Australia/Oceania (~8.5M km²).',
    examTip: 'Asia holds ~60% of the world’s population and ~30% of total land area; Africa has the highest number of sovereign countries (54).',
    tags: ['continents', 'asia', 'africa', 'area'],
  },
  {
    id: 'wg-oceans', cat: 'World Geography',
    q: 'Five world oceans ordered by area & the deepest point on Earth',
    a: 'Pacific Ocean > Atlantic Ocean > Indian Ocean > Southern (Antarctic) Ocean > Arctic Ocean. Deepest point: Challenger Deep in the Mariana Trench (Pacific Ocean, ~10,935 m below sea level).',
    examTip: 'Pakistan’s southern coast opens into the Arabian Sea, part of the northern Indian Ocean.',
    tags: ['oceans', 'pacific', 'mariana trench', 'indian ocean'],
  },
  {
    id: 'wg-rivers', cat: 'World Geography',
    q: 'Longest rivers & highest waterfalls in the world',
    a: 'Longest rivers: Nile (~6,650 km, north through 11 African nations) and Amazon (~6,400 km, largest by water discharge/volume). Highest waterfall: Angel Falls in Venezuela (979 m).',
    examTip: 'Keep the distinction clear: Nile = traditionally longest; Amazon = greatest water flow (about 20% of global river discharge).',
    tags: ['nile', 'amazon', 'rivers', 'waterfalls'],
  },
  {
    id: 'wg-hormuz', cat: 'World Geography',
    q: 'Strait of Hormuz — location & strategic importance',
    a: 'Narrow maritime waterway between Iran (north) and Oman/UAE (south), linking the Persian Gulf to the Gulf of Oman and Arabian Sea.',
    examTip: 'Roughly one-fifth of globally traded petroleum/LNG passes through the Strait of Hormuz right next to Pakistan’s Makran coast and Gwadar Port.',
    tags: ['strait', 'hormuz', 'oil', 'arabian sea', 'gwadar'],
  },
  {
    id: 'wg-suez-panama', cat: 'World Geography',
    q: 'Suez Canal vs Panama Canal',
    a: 'Suez Canal (opened 1869, Egypt): connects Mediterranean Sea to Red Sea (Europe ↔ Indian Ocean without circling Africa). Panama Canal (opened 1914): connects Atlantic Ocean to Pacific Ocean across Central America using locks.',
    examTip: 'Suez is sea-level (no locks); Panama uses elevated freshwater lakes and lock gates.',
    tags: ['suez', 'panama', 'canals', 'shipping'],
  },
  {
    id: 'wg-malacca-bosphorus', cat: 'World Geography',
    q: 'Strait of Malacca, Bab-el-Mandeb & Bosphorus',
    a: 'Malacca (Malaysia–Indonesia): links Indian Ocean & South China Sea; Bab-el-Mandeb (Yemen–Djibouti/Eritrea): southern gateway of Red Sea; Bosphorus (Turkiye): divides Europe & Asia, linking Black Sea & Sea of Marmara.',
    examTip: 'Memorise the triad of global maritime corridors: Gibraltar (Atlantic–Med), Suez (Med–Red Sea), Bab-el-Mandeb (Red Sea–Arabian Sea).',
    tags: ['malacca', 'bosphorus', 'bab-el-mandeb', 'straits'],
  },
  {
    id: 'wg-mountains', cat: 'World Geography',
    q: 'Longest mountain range vs highest mountain range',
    a: 'Longest continental mountain range: The Andes (~7,000+ km along western South America). Highest mountain range: The Himalayas (home to Everest, 8,849 m), contiguous with the Karakoram in Pakistan.',
    examTip: 'Longest underwater chain is the Mid-Oceanic Ridge (~65,000 km). Highest African peak: Mt. Kilimanjaro (Tanzania, 5,895 m).',
    tags: ['andes', 'himalayas', 'mountains'],
  },
  {
    id: 'wg-landlocked', cat: 'World Geography',
    q: 'Largest landlocked countries & sea-border extremes',
    a: 'Largest landlocked country: Kazakhstan. Second largest: Mongolia. Doubly landlocked (bordered only by landlocked countries): Uzbekistan and Liechtenstein.',
    examTip: 'Gwadar Port gives landlocked Central Asian states (and western China) their shortest warm-water route to the Arabian Sea.',
    tags: ['landlocked', 'kazakhstan', 'central asia', 'gwadar'],
  },

  // ── Organisations ───────────────────────────────────────────────────────────
  {
    id: 'org-un', cat: 'Organisations',
    q: 'United Nations (UN) — founding, HQ & 6 principal organs',
    a: 'Founded 24 October 1945 (San Francisco Charter). HQ: New York. Pakistan joined on 30 September 1947. Principal organs: General Assembly, Security Council (5 permanent veto members: China, France, Russia, UK, USA + 10 elected), ECOSOC, Secretariat, ICJ (HQ in The Hague, Netherlands), Trusteeship Council.',
    examTip: 'All UN principal organs are in New York EXCEPT the International Court of Justice (ICJ), which sits at the Peace Palace in The Hague.',
    tags: ['un', 'security council', 'icj', 'hague'],
  },
  {
    id: 'org-saarc', cat: 'Organisations',
    q: 'SAARC — members & Secretariat',
    a: 'South Asian Association for Regional Cooperation, founded 8 December 1985 in Dhaka; Secretariat in Kathmandu, Nepal. 8 members: Afghanistan, Bangladesh, Bhutan, India, Maldives, Nepal, Pakistan, Sri Lanka.',
    examTip: 'Founded in Dhaka, Secretariat in Kathmandu — Afghan entry as 8th member occurred in 2007.',
    tags: ['saarc', 'kathmandu', 'south asia'],
  },
  {
    id: 'org-oic', cat: 'Organisations',
    q: 'OIC (Organisation of Islamic Cooperation) — founding & HQ',
    a: 'Founded 25 September 1969 in Rabat, Morocco; Permanent Secretariat HQ in Jeddah, Saudi Arabia. 57 member states across four continents; Pakistan is a founding member.',
    examTip: 'The second OIC Summit (1974) was hosted by Pakistan in Lahore.',
    tags: ['oic', 'jeddah', 'lahore summit'],
  },
  {
    id: 'org-sco', cat: 'Organisations',
    q: 'SCO (Shanghai Cooperation Organisation) — HQ & Pakistan membership',
    a: 'Founded 2001 in Shanghai; HQ in Beijing, China. Regional Anti-Terrorist Structure (RATS) in Tashkent. Pakistan and India became full members in 2017; Iran joined in 2023 and Belarus in 2024.',
    examTip: 'Frequently tested in Pak Studies Foreign Policy & current affairs quizzes.',
    tags: ['sco', 'beijing', 'eurasia'],
  },
  {
    id: 'org-eco', cat: 'Organisations',
    q: 'ECO (Economic Cooperation Organisation)',
    a: 'Successor to RCD (1964, Pakistan–Iran–Turkiye); established as ECO in 1985 and expanded in 1992 to 10 members (adding Afghanistan and six former Soviet Muslim-majority republics). HQ: Tehran, Iran.',
    examTip: 'Original RCD trio: Pakistan, Iran, Turkiye.',
    tags: ['eco', 'rcd', 'tehran', 'trade'],
  },
  {
    id: 'org-asean-brics', cat: 'Organisations',
    q: 'ASEAN vs BRICS & NATO HQs',
    a: 'ASEAN (HQ: Jakarta, Indonesia; 10 SE Asian members); NATO (HQ: Brussels, Belgium); WHO / WTO / ILO (HQ: Geneva, Switzerland); UNESCO (Paris); IMF & World Bank (Washington, D.C.); IAEA (Vienna, Austria).',
    examTip: 'Quick HQ memory trick: “Geneva = Health/Trade/Labour (WHO, WTO, ILO); Vienna = Atomic/Oil (IAEA, OPEC); Paris = Culture (UNESCO); Brussels = NATO & EU”.',
    tags: ['asean', 'who', 'unesco', 'nato', 'headquarters'],
  },

  // ── Science & Space ─────────────────────────────────────────────────────────
  {
    id: 'sci-abdus-salam', cat: 'Science & Space',
    q: 'Pakistan’s Nobel Laureates & SUPARCO',
    a: 'Dr. Abdus Salam won the 1979 Nobel Prize in Physics (with Sheldon Glashow & Steven Weinberg) for electroweak unification. Malala Yousafzai won the 2014 Nobel Peace Prize. Pakistan’s space agency SUPARCO was established in 1961; Badr-1 (1990) was Pakistan’s first satellite.',
    examTip: 'SUPARCO (1961) was led early on by Dr. Abdus Salam; Badr-1 launched on 16 July 1990.',
    tags: ['abdus salam', 'nobel', 'suparco', 'badr-1'],
  },
  {
    id: 'sci-instruments', cat: 'Science & Space',
    q: 'Essential scientific measuring instruments',
    a: 'Barometer (atmospheric pressure), Anemometer (wind speed), Hygrometer (humidity), Seismograph (earthquakes), Ammeter (electric current), Galvanometer (small currents), Pyrometer (high furnace temperatures), Sphygmomanometer (blood pressure).',
    examTip: 'Match prefixes cleanly: Hydro/Hygro (water/humidity), Baro (pressure), Anemo (wind), Seismo (earthquakes).',
    tags: ['instruments', 'physics', 'science'],
  },
  {
    id: 'sci-vitamins', cat: 'Science & Space',
    q: 'Vitamins, solubility & classic deficiency diseases',
    a: 'Fat-soluble: A, D, E, K (stored in liver/fatty tissue). Water-soluble: B-complex & C. Deficiencies: A → Night blindness; B₁ → Beriberi; C → Scurvy; D → Rickets (osteomalacia in adults); K → Slow blood clotting; Iodine → Goitre.',
    examTip: 'Remember “KEDA” = Fat-soluble (K, E, D, A); everything else (B & C) dissolves in water and isn’t stored long-term.',
    tags: ['vitamins', 'biology', 'health'],
  },
  {
    id: 'sci-solar', cat: 'Science & Space',
    q: 'Solar System extremes (order, size, temperature)',
    a: 'Order from Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. Largest: Jupiter. Hottest planet: Venus (~465°C due to dense CO₂ greenhouse effect). Closest to Earth’s size: Venus. Asteroid belt lies between Mars & Jupiter.',
    examTip: 'Trap alert: Mercury is closest to the Sun, yet Venus is hotter because of runaway greenhouse CO₂.',
    tags: ['planets', 'solar system', 'astronomy'],
  },
  {
    id: 'sci-elements', cat: 'Science & Space',
    q: 'Most abundant elements (Universe, Earth’s crust, Atmosphere)',
    a: 'Universe: Hydrogen (~74%) & Helium. Earth’s atmosphere: Nitrogen (~78%) & Oxygen (~21%). Earth’s crust: Oxygen (~46%) & Silicon (~28%), then Aluminium & Iron.',
    examTip: 'Air ≠ Crust! Atmosphere is led by Nitrogen (78%), whereas Earth’s solid rocks/crust are led by Oxygen (silicates, 46%).',
    tags: ['chemistry', 'earth', 'atmosphere', 'elements'],
  },

  // ── History & Milestones ────────────────────────────────────────────────────
  {
    id: 'his-landmarks', cat: 'History & Milestones',
    q: 'Key subcontinental milestones leading to 1947',
    a: 'All-India Muslim League founded: 30 Dec 1906 (Dhaka); Lucknow Pact: 1916; Fourteen Points of Quaid-e-Azam: March 1929; Allahabad Address (Allama Iqbal): 1930; Lahore/Pakistan Resolution: 23 March 1940; 3rd June Plan & Independence: 14 August 1947 (27 Ramadan 1366 AH).',
    examTip: 'Also remember: Quaid-e-Azam joined the Muslim League in 1913; the name “Pakistan” was coined by Chaudhry Rahmat Ali in 1933 (“Now or Never”).',
    tags: ['pakistan movement', '1940', 'iqbal', 'jinnah'],
  },
  {
    id: 'his-computing', cat: 'History & Milestones',
    q: 'Pioneering milestones in computing & the web',
    a: 'Ada Lovelace (first published algorithm, 1843), Alan Turing (computability & Turing Machine, 1936), Transistor (Bell Labs, 1947), ARPANET (first packet-switched precursor to Internet, 1969), Tim Berners-Lee (World Wide Web & HTTP at CERN, 1989–1991).',
    examTip: 'Distinguish the Internet (global TCP/IP network hardware/protocols) from the World Wide Web (hypertext pages accessed via HTTP over it).',
    tags: ['computing', 'turing', 'www', 'history'],
  },
  {
    id: 'his-space', cat: 'History & Milestones',
    q: 'Human spaceflight milestones',
    a: 'Sputnik 1 (first artificial satellite, USSR, 4 Oct 1957); Yuri Gagarin (first human in space, 1961); Apollo 11 (Neil Armstrong & Buzz Aldrin Moon landing, 20 July 1969); James Webb Space Telescope launched Dec 2021.',
    examTip: 'Sputnik 1 (1957) ushered in the Space Age just 12 years before Apollo 11.',
    tags: ['space', 'apollo', 'sputnik', 'moon'],
  },

  // ── Honours & Records ───────────────────────────────────────────────────────
  {
    id: 'rec-dates', cat: 'Honours & Records',
    q: 'Important national & international observance days',
    a: '5 Feb: Kashmir Solidarity Day; 23 Mar: Pakistan Day; 28 May: Youm-e-Takbeer (1998 nuclear tests); 14 Aug: Independence Day; 6 Sep: Defence Day; 11 Sep: Quaid-e-Azam anniversary; 9 Nov: Iqbal Day; 25 Dec: Quaid-e-Azam Birthday · Global: 22 Apr (Earth Day), 24 Oct (UN Day), 10 Dec (Human Rights Day).',
    examTip: 'Youm-e-Takbeer marks 28 May 1998 at Chagai, Balochistan.',
    tags: ['days', 'dates', 'pakistan', 'un'],
  },
  {
    id: 'rec-pak-firsts', cat: 'Honours & Records',
    q: 'Notable “Firsts” in Pakistan’s state history',
    a: 'First Governor-General: Quaid-e-Azam Muhammad Ali Jinnah; First Prime Minister: Liaquat Ali Khan; First President (1956): Iskander Mirza; National Anthem lyrics by Hafeez Jalandhari & music by Ahmad G. Chagla (approved 1954); First State Bank Governor: Zahid Hussain.',
    examTip: 'Don’t swap Jinnah (first Governor-General) with Iskander Mirza (last Governor-General & first President after 23 March 1956).',
    tags: ['firsts', 'jinnah', 'liaquat ali khan', 'anthem'],
  },
];

export const GK_CAPITALS: GkCapital[] = [
  { country: 'Pakistan', capital: 'Islamabad', currency: 'Pakistani Rupee (PKR)', region: 'Asia', note: 'Capital shifted from Karachi → Rawalpindi (interim) → Islamabad (1960s)' },
  { country: 'China', capital: 'Beijing', currency: 'Renminbi / Yuan (CNY)', region: 'Asia', note: 'Shanghai is the largest financial city, Beijing is the political capital' },
  { country: 'India', capital: 'New Delhi', currency: 'Indian Rupee (INR)', region: 'Asia' },
  { country: 'Afghanistan', capital: 'Kabul', currency: 'Afghani (AFN)', region: 'Asia' },
  { country: 'Bangladesh', capital: 'Dhaka', currency: 'Taka (BDT)', region: 'Asia' },
  { country: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte / Colombo', currency: 'Sri Lankan Rupee (LKR)', region: 'Asia' },
  { country: 'Nepal', capital: 'Kathmandu', currency: 'Nepalese Rupee (NPR)', region: 'Asia', note: 'Hosts SAARC Secretariat' },
  { country: 'Japan', capital: 'Tokyo', currency: 'Yen (JPY)', region: 'Asia' },
  { country: 'South Korea', capital: 'Seoul', currency: 'Won (KRW)', region: 'Asia' },
  { country: 'Malaysia', capital: 'Kuala Lumpur', currency: 'Ringgit (MYR)', region: 'Asia', note: 'Putrajaya is the administrative capital' },
  { country: 'Indonesia', capital: 'Jakarta', currency: 'Rupiah (IDR)', region: 'Asia', note: 'Worlds largest archipelagic & Muslim-majority population state' },
  { country: 'Kazakhstan', capital: 'Astana', currency: 'Tenge (KZT)', region: 'Asia', note: 'Worlds largest landlocked country' },
  { country: 'Iran', capital: 'Tehran', currency: 'Iranian Rial (IRR)', region: 'Middle East' },
  { country: 'Saudi Arabia', capital: 'Riyadh', currency: 'Saudi Riyal (SAR)', region: 'Middle East', note: 'Jeddah hosts the OIC Secretariat' },
  { country: 'United Arab Emirates', capital: 'Abu Dhabi', currency: 'UAE Dirham (AED)', region: 'Middle East', note: 'Trap: Abu Dhabi is the capital, not Dubai' },
  { country: 'Turkiye', capital: 'Ankara', currency: 'Turkish Lira (TRY)', region: 'Middle East', note: 'Trap: Ankara is the capital, not Istanbul' },
  { country: 'Qatar', capital: 'Doha', currency: 'Qatari Riyal (QAR)', region: 'Middle East' },
  { country: 'Egypt', capital: 'Cairo', currency: 'Egyptian Pound (EGP)', region: 'Africa' },
  { country: 'Nigeria', capital: 'Abuja', currency: 'Naira (NGN)', region: 'Africa', note: 'Largest African population; Lagos was former capital' },
  { country: 'South Africa', capital: 'Pretoria (exec.), Cape Town (leg.), Bloemfontein (jud.)', currency: 'Rand (ZAR)', region: 'Africa' },
  { country: 'Kenya', capital: 'Nairobi', currency: 'Kenyan Shilling (KES)', region: 'Africa', note: 'Hosts UNEP & UN-Habitat headquarters' },
  { country: 'United Kingdom', capital: 'London', currency: 'Pound Sterling (GBP)', region: 'Europe' },
  { country: 'France', capital: 'Paris', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Germany', capital: 'Berlin', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Switzerland', capital: 'Bern', currency: 'Swiss Franc (CHF)', region: 'Europe', note: 'Trap: Bern is the de-facto capital, not Geneva or Zurich' },
  { country: 'Netherlands', capital: 'Amsterdam', currency: 'Euro (EUR)', region: 'Europe', note: 'Seat of government & ICJ is The Hague' },
  { country: 'Russia', capital: 'Moscow', currency: 'Ruble (RUB)', region: 'Europe' },
  { country: 'United States', capital: 'Washington, D.C.', currency: 'US Dollar (USD)', region: 'Americas' },
  { country: 'Canada', capital: 'Ottawa', currency: 'Canadian Dollar (CAD)', region: 'Americas', note: 'Trap: Ottawa is capital, not Toronto or Vancouver' },
  { country: 'Brazil', capital: 'Brasília', currency: 'Brazilian Real (BRL)', region: 'Americas', note: 'Trap: Brasília is capital, not Rio or São Paulo' },
  { country: 'Australia', capital: 'Canberra', currency: 'Australian Dollar (AUD)', region: 'Oceania', note: 'Planned capital chosen between Sydney and Melbourne' },
  { country: 'New Zealand', capital: 'Wellington', currency: 'New Zealand Dollar (NZD)', region: 'Oceania', note: 'Southernmost sovereign capital city on Earth' },
];

export const GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which mountain pass connects Pakistan with China along the Karakoram Highway?', o: ['Khunjerab Pass', 'Bolan Pass', 'Khyber Pass', 'Lowari Pass'], a: 0, why: 'Khunjerab Pass (4,693 m) connects Gilgit-Baltistan in Pakistan with Xinjiang in China.' },
  { cat: 'Pakistan GK', q: 'Under the 1960 Indus Waters Treaty, which three rivers were allocated exclusively to Pakistan?', o: ['Ravi, Beas, Sutlej', 'Indus, Jhelum, Chenab', 'Indus, Ravi, Kabul', 'Chenab, Sutlej, Jhelum'], a: 1, why: 'The three Western Rivers — Indus, Jhelum and Chenab — were allocated to Pakistan, and Ravi, Beas and Sutlej to India.' },
  { cat: 'Pakistan GK', q: 'With which country does Pakistan share its longest international land border?', o: ['Iran', 'China', 'Afghanistan', 'India'], a: 3, why: 'Pakistan shares its longest border (~3,323 km) with India, followed by Afghanistan (~2,611 km), Iran (~909 km) and China (~599 km).' },
  { cat: 'Pakistan GK', q: 'On which river is the Mangla Dam built?', o: ['Indus River', 'Jhelum River', 'Chenab River', 'Kabul River'], a: 1, why: 'Mangla Dam is built on the Jhelum River, whereas Tarbela Dam is on the Indus River.' },
  { cat: 'Pakistan GK', q: 'Who was the first President of the Islamic Republic of Pakistan under the 1956 Constitution?', o: ['Quaid-e-Azam', 'Khawaja Nazimuddin', 'Iskander Mirza', 'Ayub Khan'], a: 2, why: 'Iskander Mirza became Pakistan’s last Governor-General and first President when the 1956 Constitution took effect on 23 March 1956.' },
  { cat: 'Pakistan GK', q: 'Which cold high-altitude desert is located near Skardu in Gilgit-Baltistan?', o: ['Cholistan', 'Katpana', 'Kharan', 'Thal'], a: 1, why: 'The Katpana Cold Desert near Skardu sits around 2,226 m above sea level.' },
  { cat: 'World Geography', q: 'Which strait separates Iran from Oman/UAE and links the Persian Gulf to the Arabian Sea?', o: ['Strait of Malacca', 'Strait of Gibraltar', 'Strait of Hormuz', 'Bab-el-Mandeb'], a: 2, why: 'The Strait of Hormuz connects the Persian Gulf with the Gulf of Oman and Arabian Sea near Gwadar.' },
  { cat: 'World Geography', q: 'Which canal joins the Mediterranean Sea directly to the Red Sea without lock gates?', o: ['Panama Canal', 'Suez Canal', 'Kiel Canal', 'Corinth Canal'], a: 1, why: 'The Suez Canal in Egypt runs at sea level between Port Said on the Mediterranean and Suez on the Red Sea.' },
  { cat: 'World Geography', q: 'What is the capital city of Australia?', o: ['Sydney', 'Melbourne', 'Perth', 'Canberra'], a: 3, why: 'Canberra was purpose-built in 1913 as Australia’s federal capital between rival cities Sydney and Melbourne.' },
  { cat: 'World Geography', q: 'What is the capital city of Switzerland?', o: ['Geneva', 'Zurich', 'Bern', 'Basel'], a: 2, why: 'Bern is the de-facto federal capital of Switzerland, though Geneva hosts many UN agencies.' },
  { cat: 'World Geography', q: 'Which is the largest landlocked country in the world by area?', o: ['Mongolia', 'Afghanistan', 'Kazakhstan', 'Ethiopia'], a: 2, why: 'Kazakhstan in Central Asia is the world’s largest landlocked country (~2.72 million km²).' },
  { cat: 'World Geography', q: 'In which ocean is the Challenger Deep (Mariana Trench) located?', o: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Southern Ocean'], a: 0, why: 'The Mariana Trench lies in the western Pacific Ocean east of the Mariana Islands.' },
  { cat: 'Organisations', q: 'Where is the headquarters of the International Court of Justice (ICJ) located?', o: ['New York', 'Geneva', 'Vienna', 'The Hague'], a: 3, why: 'The ICJ sits at the Peace Palace in The Hague, Netherlands; the other five UN organs are based in New York.' },
  { cat: 'Organisations', q: 'Where is the Secretariat of SAARC located?', o: ['Dhaka', 'Kathmandu', 'Islamabad', 'Colombo'], a: 1, why: 'SAARC was founded in Dhaka in 1985, while its permanent Secretariat is in Kathmandu, Nepal.' },
  { cat: 'Organisations', q: 'Which city hosts the Permanent Secretariat of the OIC?', o: ['Makkah', 'Rabat', 'Jeddah', 'Cairo'], a: 2, why: 'The Organisation of Islamic Cooperation (OIC) has its Permanent Secretariat in Jeddah, Saudi Arabia.' },
  { cat: 'Organisations', q: 'Pakistan and India became full members of the Shanghai Cooperation Organisation (SCO) in:', o: ['2001', '2010', '2017', '2022'], a: 2, why: 'Both Pakistan and India joined the SCO as full members at the 2017 Astana summit.' },
  { cat: 'Science & Space', q: 'In which year did Dr. Abdus Salam receive the Nobel Prize in Physics?', o: ['1969', '1979', '1985', '1990'], a: 1, why: 'Dr. Abdus Salam shared the 1979 Nobel Prize in Physics for electroweak unification theory.' },
  { cat: 'Science & Space', q: 'Why is Venus hotter than Mercury even though Mercury is closer to the Sun?', o: ['Venus rotates faster', 'Venus has a thick CO₂ greenhouse atmosphere', 'Venus has active oceans', 'Mercury reflects zero sunlight'], a: 1, why: 'Venus’s dense CO₂ atmosphere traps outgoing thermal radiation in a runaway greenhouse effect (~465 °C).' },
  { cat: 'Science & Space', q: 'Which two elements together make up the vast majority of Earth’s continental crust by mass?', o: ['Nitrogen and Carbon', 'Oxygen and Silicon', 'Iron and Nickel', 'Hydrogen and Helium'], a: 1, why: 'Silicate minerals mean Oxygen (~46%) and Silicon (~28%) dominate Earth’s crust; Nitrogen dominates the air.' },
  { cat: 'Science & Space', q: 'Deficiency of which vitamin causes impaired blood clotting?', o: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin K'], a: 3, why: 'Vitamin K is essential for synthesising clotting factors; Vitamin D relates to bone mineralisation.' },
  { cat: 'History & Milestones', q: 'Who presented the Allahabad Address in 1930 envisioning a separate Muslim state in north-west India?', o: ['Liaquat Ali Khan', 'Allama Muhammad Iqbal', 'Sir Syed Ahmad Khan', 'Maulana Muhammad Ali Jauhar'], a: 1, why: 'Allama Iqbal delivered his historic Presidential Address at the Muslim League session in Allahabad in December 1930.' },
  { cat: 'History & Milestones', q: 'What was Pakistan’s first indigenously developed experimental satellite launched in 1990?', o: ['PakSat-1R', 'PRSS-1', 'Badr-1', 'Sputnik-PK'], a: 2, why: 'Badr-1, developed by SUPARCO engineers, launched on 16 July 1990.' },
  { cat: 'Honours & Records', q: 'Which city is the capital of Turkiye?', o: ['Istanbul', 'Izmir', 'Ankara', 'Bursa'], a: 2, why: 'Ankara became Turkiye’s capital in 1923; Istanbul is the largest city by population.' },
  { cat: 'Honours & Records', q: 'Youm-e-Takbeer is observed in Pakistan every year on:', o: ['23 March', '28 May', '6 September', '25 December'], a: 1, why: '28 May marks Pakistan’s Chagai nuclear tests in 1998.' },
];

import { X6_GK_ITEMS, X6_GK_CAPITALS, X6_GK_MCQS } from '../expansions/expansionAllSections';
import { X7_GK_ITEMS, X7_GK_CAPITALS, X7_GK_MCQS } from '../expansions/expansionAllSections2';
import { X8_GK_ITEMS, X8_GK_CAPITALS, X8_GK_MCQS } from '../expansions/expansionAllSections3';
import { X9_GK_ITEMS, X9_GK_CAPITALS, X9_GK_MCQS } from '../expansions/expansionAllSections4';
import { X10_GK_ITEMS, X10_GK_CAPITALS, X10_GK_MCQS } from '../expansions/expansionAllSections5';
import { X11_GK_ITEMS, X11_GK_CAPITALS, X11_GK_MCQS } from '../expansions/expansionAllSections6';
import { X12_GK_ITEMS, X12_GK_CAPITALS, X12_GK_MCQS } from '../expansions/expansionAllSections7';
import { X13_GK_ITEMS, X13_GK_CAPITALS, X13_GK_MCQS } from '../expansions/expansionAllSections8';
import { X14_GK_ITEMS, X14_GK_CAPITALS, X14_GK_MCQS } from '../expansions/expansionAllSections9';
import { X15_GK_ITEMS, X15_GK_CAPITALS, X15_GK_MCQS } from '../expansions/expansionAllSections10';
import { X16_GK_ITEMS, X16_GK_CAPITALS, X16_GK_MCQS } from '../expansions/expansionV1151RichData';
import { X18_GK_ITEMS, X18_GK_CAPITALS, X18_GK_MCQS } from '../expansions/expansionV1153RichData';
import { X19_GK_ITEMS, X19_GK_CAPITALS, X19_GK_MCQS } from '../expansions/expansionV1154Nexus';
import { X20_GK_ITEMS, X20_GK_CAPITALS, X20_GK_MCQS } from '../expansions/expansionV1160Atlas';
import { X21_GK_ITEMS, X21_GK_CAPITALS, X21_GK_MCQS } from '../expansions/expansionV1161StudyPack';
import { ALL_WORLD_COUNTRIES } from './worldCountries';
for (const g of [...X6_GK_ITEMS, ...X7_GK_ITEMS, ...X8_GK_ITEMS, ...X9_GK_ITEMS, ...X10_GK_ITEMS, ...X11_GK_ITEMS, ...X12_GK_ITEMS, ...X13_GK_ITEMS, ...X14_GK_ITEMS, ...X15_GK_ITEMS, ...X16_GK_ITEMS, ...X18_GK_ITEMS, ...X19_GK_ITEMS, ...X20_GK_ITEMS, ...X21_GK_ITEMS]) {
  if (!GK_ITEMS.some(y => y.id === g.id)) GK_ITEMS.push(g);
}
for (const c of [...X6_GK_CAPITALS, ...X7_GK_CAPITALS, ...X8_GK_CAPITALS, ...X9_GK_CAPITALS, ...X10_GK_CAPITALS, ...X11_GK_CAPITALS, ...X12_GK_CAPITALS, ...X13_GK_CAPITALS, ...X14_GK_CAPITALS, ...X15_GK_CAPITALS, ...X16_GK_CAPITALS, ...X18_GK_CAPITALS, ...X19_GK_CAPITALS, ...X20_GK_CAPITALS, ...X21_GK_CAPITALS]) {
  if (!GK_CAPITALS.some(y => y.country.toLowerCase() === c.country.toLowerCase())) GK_CAPITALS.push(c);
}
const gkRegionFromWorld = (c: (typeof ALL_WORLD_COUNTRIES)[number]): GkCapital['region'] => {
  if (c.region === 'middle-east') return 'Middle East';
  if (c.region === 'europe') return 'Europe';
  if (c.region === 'americas') return 'Americas';
  if (c.continent === 'Oceania') return 'Oceania';
  if (c.continent.includes('Africa')) return 'Africa';
  return 'Asia';
};
for (const c of ALL_WORLD_COUNTRIES) {
  const norm = c.name.toLowerCase();
  if (!GK_CAPITALS.some(y => {
    const yn = y.country.toLowerCase();
    return yn === norm || (norm === 'turkiye' && yn.startsWith('turk'));
  })) {
    GK_CAPITALS.push({ country: c.name, capital: c.capital, currency: c.currency, region: gkRegionFromWorld(c), note: `${c.continent} (${c.iso2})` });
  }
}
for (const q of [...X6_GK_MCQS, ...X7_GK_MCQS, ...X8_GK_MCQS, ...X9_GK_MCQS, ...X10_GK_MCQS, ...X11_GK_MCQS, ...X12_GK_MCQS, ...X13_GK_MCQS, ...X14_GK_MCQS, ...X15_GK_MCQS, ...X16_GK_MCQS, ...X18_GK_MCQS, ...X19_GK_MCQS, ...X20_GK_MCQS, ...X21_GK_MCQS]) {
  if (!GK_MCQS.some(y => y.q.toLowerCase() === q.q.toLowerCase())) GK_MCQS.push(q);
}
