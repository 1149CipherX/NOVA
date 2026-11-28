// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · LIVE EARTH — extra model domains + per-domain notes.
// IMPORTANT: these are deterministic, rounded planning estimates projected from
// 1 Jan 2026 at a fixed per-second rate. They are NOT live statistics and NOTHING
// here is fetched from the network. Use the linked real-data sites for facts.
// Counter = [label, base value at 1 Jan 2026, per-second rate, unit]
// ═════════════════════════════════════════════════════════════════════════════
export type EarthCounter = [string, number, number, string];

export const EARTH_EXTRA: { domain: string; counters: EarthCounter[] }[] = [
  {
    domain: 'Economy', counters: [
      ['World economic output (year)', 0, 3490000, 'USD'], ['Goods traded worldwide (year)', 0, 760000, 'USD'],
      ['Gold mined (year)', 0, 0.114, 'tonnes'], ['Steel produced (year)', 0, 59.6, 'tonnes'],
      ['Cement produced (year)', 0, 130, 'tonnes'], ['Plastic produced (year)', 0, 12.7, 'tonnes'],
      ['Smartphones sold (year)', 0, 38, 'phones'], ['Cars sold (year)', 0, 2.85, 'cars'],
      ['Semiconductors shipped (year)', 0, 32000, 'chips'], ['Container TEUs handled', 0, 27.4, 'TEUs'],
    ]
  },
  {
    domain: 'Science', counters: [
      ['Research papers published (year)', 0, 0.095, 'papers'], ['Patents filed (year)', 0, 0.11, 'patents'],
      ['Wikipedia edits, all languages (year)', 0, 6, 'edits'], ['Lightning flashes (year)', 0, 44, 'flashes'],
      ['Sunlight reaching Earth', 0, 1.74e17, 'joules'], ['Earthquakes M5+ (year)', 0, 0.00005, 'quakes'],
      ['Cosmic muons hitting 1 m² earth (year)', 0, 167, 'muons'], ['Meteoroids entering atmosphere', 0, 520, 'particles'],
    ]
  },
  {
    domain: 'Pakistan Extra', counters: [
      ['Births in Pakistan (year, est.)', 0, 0.19, 'births'], ['Wheat harvested (year, est.)', 0, 0.89, 'tonnes'],
      ['Rice harvested (year, est.)', 0, 0.29, 'tonnes'], ['Sugarcane harvested (year, est.)', 0, 2.8, 'tonnes'],
      ['Electricity generated (year, est.)', 0, 4.28, 'MWh'], ['CO₂ emitted (year, est.)', 0, 7.9, 'tonnes'],
      ['Remittances received (year, est.)', 0, 950, 'USD'], ['Economic output (year, est.)', 0, 11700, 'USD'],
      ['Cotton bales produced (year, est.)', 0, 0.27, 'bales'], ['Solar rooftop capacity added', 0, 0.095, 'kW'],
    ]
  },
  {
    domain: 'Climate & Oceans', counters: [
      ['Global sea level anomaly', 102, 0.00000014, 'mm'], ['Ocean heat absorbed (year)', 0, 3.8e14, 'joules'],
      ['Arctic sea ice extent (ref)', 14200000, -0.02, 'km²'], ['Rainwater harvested globally', 0, 34000, 'm³'],
      ['Solar energy incoming at TOA', 0, 4.1e16, 'joules'], ['Active weather stations', 14200, 0, 'stations'],
      ['Atmospheric CO₂ level (model)', 427.5, 0.00000008, 'ppm'], ['Ocean water evaporated (year)', 0, 13800000, 'tonnes'],
      ['Greenland & Antarctic ice melt (est.)', 0, 13200, 'tonnes'], ['Argo ocean floats drifting', 3950, 0, 'floats'],
    ]
  },
  {
    domain: 'Space & Cosmos', counters: [
      ['Earth travel around Sun (year)', 0, 29.78, 'km'], ['Sunlight travel from Sun', 149600000, 0, 'km'],
      ['James Webb telemetry time', 0, 1, 'seconds'], ['Radio waves from Earth (radius)', 125, 0.0000000317, 'light-years'],
      ['Hubble deep-sky observations', 1650000, 0.00012, 'exposures'], ['Hydrogen fused inside Sun (year)', 0, 6e8, 'tonnes'],
    ]
  },
  {
    domain: 'Biodiversity & Forests', counters: [
      ['Pollination flights worldwide (day est.)', 0, 920000, 'visits'], ['Coral polyps calcifying CaCO₃', 0, 28500, 'kg'],
      ['Mangrove blue-carbon sequestered', 0, 680, 'kg'], ['Known bird species globally', 11180, 0, 'species'],
      ['Known plant species catalogued', 391000, 0, 'species'], ['Soil microbes per gram (avg)', 1000000000, 0, 'cells/g'],
    ]
  },
];

/** One-paragraph note + where to find REAL data, per domain. */
export const EARTH_NOTES: Record<string, { about: string; real: { t: string; url: string }[] }> = {
  People: { about: 'Population-style counters use rounded growth rates (about 2.2 net new people per second worldwide). Real figures come from census and UN demographic estimates and are revised often.', real: [{ t: 'Our World in Data — Population', url: 'https://ourworldindata.org/population-growth' }, { t: 'Worldometer', url: 'https://www.worldometers.info' }] },
  Environment: { about: 'Emission, forest and energy numbers are order-of-magnitude yearly totals divided into per-second rates. Real measurements vary by year and method.', real: [{ t: 'NOAA CO₂ trends', url: 'https://gml.noaa.gov/ccgg/trends/' }, { t: 'Global Forest Watch', url: 'https://www.globalforestwatch.org' }] },
  Energy: { about: 'Annual totals for electricity, oil and gas are spread evenly across the year. Real consumption has daily and seasonal patterns that this model ignores.', real: [{ t: 'Electricity Maps (live grids)', url: 'https://app.electricitymaps.com' }, { t: 'Our World in Data — Energy', url: 'https://ourworldindata.org/energy' }] },
  Digital: { about: 'Digital activity totals (email, search, data) are broad estimates; companies seldom publish exact figures, so treat these as rough scale only.', real: [{ t: 'Our World in Data — Internet', url: 'https://ourworldindata.org/internet' }] },
  Space: { about: 'Counts such as satellites and exoplanets change as launches and discoveries happen; the model only nudges them gently. Voyager 1’s distance uses an approximate constant speed.', real: [{ t: 'NASA', url: 'https://www.nasa.gov' }, { t: 'Spot the Station', url: 'https://spotthestation.nasa.gov' }] },
  'Space & Cosmos': { about: 'Orbital speed (~29.78 km/s), solar fusion (~600M tonnes H/sec) and 1 AU distance express astrophysical orders of magnitude.', real: [{ t: 'NASA Eyes', url: 'https://eyes.nasa.gov' }, { t: 'JWST Live', url: 'https://science.nasa.gov/mission/webb/' }] },
  Health: { about: 'Heartbeat and step counts multiply average rates by population — a thought experiment, not a measurement.', real: [{ t: 'WHO', url: 'https://www.who.int' }, { t: 'CDC', url: 'https://www.cdc.gov' }] },
  Food: { about: 'Harvest and consumption numbers are annual totals smoothed to per-second figures; real harvests are seasonal and vary by region.', real: [{ t: 'Our World in Data — Food', url: 'https://ourworldindata.org/food-supply' }] },
  Water: { about: 'Water use and rainfall are rough global averages. Local reality — floods, droughts, glaciers — can differ greatly.', real: [{ t: 'NASA Earth Observatory', url: 'https://earthobservatory.nasa.gov' }, { t: 'Windy', url: 'https://www.windy.com' }] },
  Transport: { about: 'Flights in the air and trains running are typical snapshots, not live counts.', real: [{ t: 'Flightradar24 (live)', url: 'https://www.flightradar24.com' }, { t: 'MarineTraffic (live)', url: 'https://www.marinetraffic.com' }] },
  Pakistan: { about: 'Pakistan numbers are rounded estimates for scale and conversation. Use official statistics for any serious use.', real: [{ t: 'Pakistan Bureau of Statistics', url: 'https://www.pbs.gov.pk' }, { t: 'State Bank of Pakistan', url: 'https://www.sbp.org.pk' }] },
  Economy: { about: 'World output and trade are yearly totals in US dollars divided into seconds. Real values depend on exchange rates, inflation and revisions.', real: [{ t: 'World Bank', url: 'https://www.worldbank.org' }, { t: 'Our World in Data — Economic growth', url: 'https://ourworldindata.org/economic-growth' }] },
  Science: { about: 'Research output and natural events are long-run averages. Earthquakes, lightning and patents are irregular — averages hide the bursts.', real: [{ t: 'USGS Earthquakes (live)', url: 'https://earthquake.usgs.gov/earthquakes/map/' }, { t: 'Google Scholar', url: 'https://scholar.google.com' }] },
  'Pakistan Extra': { about: 'Crop and energy totals for Pakistan are rounded multi-year averages and vary strongly with weather, floods and policy.', real: [{ t: 'NDMA', url: 'https://www.ndma.gov.pk' }, { t: 'Pakistan Bureau of Statistics', url: 'https://www.pbs.gov.pk' }] },
  'Climate & Oceans': { about: 'Ocean heat, glacial melt and atmospheric flux change continuously across seasons. Tap Fetch Live Earth Feeds inside the Live Earth module when online to pull real USGS earthquakes and ISS orbital telemetry.', real: [{ t: 'NOAA Climate.gov', url: 'https://www.climate.gov' }, { t: 'NASA Global Climate Change', url: 'https://climate.nasa.gov' }] },
  'Biodiversity & Forests': { about: 'Ecological and biodiversity metrics illustrate living biosphere scale, mangrove blue-carbon storage, and catalogued planetary life.', real: [{ t: 'IUCN Red List', url: 'https://www.iucnredlist.org' }, { t: 'GBIF Biodiversity', url: 'https://www.gbif.org' }] },
};
