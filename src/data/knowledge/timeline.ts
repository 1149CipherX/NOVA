// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · TIMELINES — key dates for revision. Years are the sorting key `y`.
// HOW TO ADD: append { y: 1947, when: '14 Aug 1947', t: 'Title', d: 'Short note', track: 'State' }.
// Dates marked “c.” are approximate. Check your textbook for the exact dates it prefers.
// ═════════════════════════════════════════════════════════════════════════════
import { X_EVENTS } from '../expansions/expansion';
import { X2_EVENTS } from '../expansions/expansion2';
import { X5_EVENTS } from '../expansions/contentPack5';
export const TRACKS = ['Pakistan Movement', 'State & Constitution', 'Science & Computing', 'Islamic History'] as const;
export type Track = typeof TRACKS[number];
export interface Ev { y: number; when: string; t: string; d: string; track: Track }
const E = (track: Track, y: number, when: string, t: string, d: string): Ev => ({ track, y, when, t, d });
const PM: Track = 'Pakistan Movement', ST: Track = 'State & Constitution', SC: Track = 'Science & Computing', IS: Track = 'Islamic History';

export const EVENTS: Ev[] = [
  // ── Pakistan Movement ──
  E(PM, 1857, '1857', 'War of Independence', 'Uprising against the East India Company; British Crown rule followed in 1858.'),
  E(PM, 1867, '1867', 'Urdu–Hindi controversy', 'Demand in Banaras to replace Urdu with Hindi in official use increased communal tension.'),
  E(PM, 1875, '1875', 'Aligarh school founded', 'Sir Syed established the school that became MAO College in 1877.'),
  E(PM, 1885, '1885', 'Indian National Congress founded', 'A political party formed to represent Indians in dealing with the British.'),
  E(PM, 1906, '30 Dec 1906', 'All-India Muslim League founded', 'Established at Dhaka after the Simla Deputation earlier that year.'),
  E(PM, 1909, '1909', 'Morley–Minto Reforms', 'Separate electorates for Muslims were granted.'),
  E(PM, 1916, '1916', 'Lucknow Pact', 'Congress accepted separate electorates; Congress–League cooperation peaked.'),
  E(PM, 1919, '1919', 'Khilafat Movement begins', 'Indian Muslims protested threats to the Ottoman Caliphate (movement lasted to about 1924).'),
  E(PM, 1928, '1928', 'Nehru Report', 'Congress-backed proposals that rejected separate electorates, which Muslims opposed.'),
  E(PM, 1929, '1929', 'Quaid’s Fourteen Points', 'Jinnah’s constitutional demands to safeguard Muslim rights.'),
  E(PM, 1930, 'Dec 1930', 'Allahabad Address', 'Allama Iqbal’s presidential address envisioned a Muslim state in the north-west.'),
  E(PM, 1933, '1933', '“Now or Never” pamphlet', 'Choudhary Rahmat Ali proposed the name “Pakistan”.'),
  E(PM, 1935, '1935', 'Government of India Act', 'Introduced provincial autonomy and a federal framework.'),
  E(PM, 1937, '1937', 'Provincial elections', 'Congress formed ministries in most provinces; Muslim grievances grew.'),
  E(PM, 1940, '23 Mar 1940', 'Lahore Resolution', 'Moved by A. K. Fazlul Huq at the Muslim League session in Lahore.'),
  E(PM, 1942, 'Mar 1942', 'Cripps Mission', 'British proposals for post-war India were rejected by both major parties.'),
  E(PM, 1945, 'Jun–Jul 1945', 'Simla Conference', 'Talks on an executive council broke down over Muslim representation.'),
  E(PM, 1946, 'Mar–Jun 1946', 'Cabinet Mission', 'Proposed a loose federation plan that was not fully accepted.'),
  E(PM, 1947, '3 Jun 1947', 'June 3 Plan', 'Partition plan announced by Lord Mountbatten.'),
  E(PM, 1947, '14 Aug 1947', 'Pakistan emerges', 'Pakistan became an independent state; Jinnah became the first Governor-General.'),

  // ── State & Constitution ──
  E(ST, 1948, '11 Sep 1948', 'Death of Quaid-e-Azam', 'Muhammad Ali Jinnah passed away in Karachi.'),
  E(ST, 1949, '12 Mar 1949', 'Objectives Resolution', 'Adopted by the Constituent Assembly under Prime Minister Liaquat Ali Khan.'),
  E(ST, 1951, '16 Oct 1951', 'Liaquat Ali Khan assassinated', 'The first Prime Minister was killed in Rawalpindi.'),
  E(ST, 1956, '23 Mar 1956', 'First Constitution', 'Pakistan became an Islamic Republic.'),
  E(ST, 1958, 'Oct 1958', 'First martial law', 'Ayub Khan took power and the 1956 Constitution was abrogated.'),
  E(ST, 1960, '19 Sep 1960', 'Indus Waters Treaty', 'India and Pakistan agreed how to share the Indus basin rivers, with World Bank help.'),
  E(ST, 1962, '1 Mar 1962', 'Second Constitution', 'Introduced a presidential system under Ayub Khan.'),
  E(ST, 1965, 'Sep 1965', 'Indo-Pakistani war', 'Followed by the Tashkent Declaration in January 1966.'),
  E(ST, 1971, '16 Dec 1971', 'Separation of East Pakistan', 'Bangladesh emerged after the 1971 war.'),
  E(ST, 1972, 'Jul 1972', 'Simla Agreement', 'Z. A. Bhutto and Indira Gandhi agreed on principles for bilateral relations.'),
  E(ST, 1973, '14 Aug 1973', '1973 Constitution enforced', 'Passed on 10 April 1973; it remains Pakistan’s constitution today.'),
  E(ST, 1974, 'Feb 1974', 'OIC Summit, Lahore', 'Leaders of Muslim countries met in Lahore.'),
  E(ST, 1985, 'Dec 1985', 'SAARC founded', 'Established at Dhaka with Pakistan as a founding member.'),
  E(ST, 1998, '28 May 1998', 'Nuclear tests', 'Pakistan conducted tests at Chagai.'),
  E(ST, 2005, '8 Oct 2005', 'Kashmir earthquake', 'A major earthquake struck northern Pakistan and Azad Kashmir.'),
  E(ST, 2010, 'Apr 2010', '18th Amendment', 'Increased provincial autonomy and removed the Concurrent List.'),
  E(ST, 2015, '2015', 'CPEC agreements', 'China–Pakistan Economic Corridor projects were launched.'),
  E(ST, 2022, 'Summer 2022', 'Catastrophic floods', 'Monsoon floods affected millions across Pakistan.'),

  // ── Science & Computing ──
  E(SC, 1687, '1687', 'Newton’s Principia', 'Laws of motion and universal gravitation published.'),
  E(SC, 1831, '1831', 'Faraday: electromagnetic induction', 'Foundation for generators and transformers.'),
  E(SC, 1843, '1843', 'Ada Lovelace’s notes', 'Described an algorithm for Babbage’s Analytical Engine — often called the first program.'),
  E(SC, 1865, '1865', 'Maxwell’s electromagnetic theory', 'Predicted electromagnetic waves and light as one.'),
  E(SC, 1897, '1897', 'Electron discovered', 'J. J. Thomson identified the electron.'),
  E(SC, 1905, '1905', 'Einstein’s “miracle year”', 'Photoelectric effect and special relativity, among other papers.'),
  E(SC, 1915, '1915', 'General relativity', 'Einstein described gravity as curved space-time.'),
  E(SC, 1929, '1929', 'Hubble’s expansion law', 'Evidence that galaxies recede at speeds proportional to distance.'),
  E(SC, 1936, '1936', 'Turing machine', 'Alan Turing formalised computation.'),
  E(SC, 1946, '1946', 'ENIAC unveiled', 'An early general-purpose electronic computer.'),
  E(SC, 1947, 'Dec 1947', 'Transistor invented', 'Bell Labs demonstrated the first transistor.'),
  E(SC, 1957, '4 Oct 1957', 'Sputnik 1', 'First artificial satellite launched by the USSR.'),
  E(SC, 1961, '12 Apr 1961', 'Yuri Gagarin', 'First human in space.'),
  E(SC, 1969, 'Jul–Oct 1969', 'Apollo 11 and ARPANET', 'First Moon landing; first ARPANET message later that year.'),
  E(SC, 1971, '1971', 'First microprocessor', 'Intel 4004 put a CPU on a single chip.'),
  E(SC, 1979, '1979', 'Abdus Salam’s Nobel Prize', 'Pakistan’s first Nobel laureate, in Physics.'),
  E(SC, 1990, '1990', 'Badr-1 and Hubble', 'Pakistan’s first satellite Badr-1 was launched; Hubble Space Telescope launched in orbit.'),
  E(SC, 1991, '1991', 'World Wide Web goes public', 'Tim Berners-Lee’s web (proposed 1989) began to spread.'),
  E(SC, 1998, '1998', 'Google founded', 'A search engine that reshaped the web.'),
  E(SC, 2007, '2007', 'iPhone launched', 'Popularised the modern smartphone.'),
  E(SC, 2012, '4 Jul 2012', 'Higgs boson announced', 'CERN reported discovery of a Higgs-like particle.'),
  E(SC, 2014, '2014', 'Malala’s Nobel Peace Prize', 'The youngest Nobel laureate; honoured for the right of children to education.'),
  E(SC, 2016, 'Feb 2016', 'Gravitational waves announced', 'LIGO reported the first direct detection (made in September 2015).'),
  E(SC, 2022, '30 Nov 2022', 'ChatGPT released', 'Brought large language models to mass use.'),

  // ── Islamic History ──
  E(IS, 570, 'c. 570 CE', 'Birth of the Prophet ﷺ', 'Born in Makkah (approximate date).'),
  E(IS, 610, 'c. 610 CE', 'First revelation', 'Revelation began at the Cave of Hira.'),
  E(IS, 622, '622 CE', 'Hijrah', 'Migration of the Prophet ﷺ from Makkah to Madinah; start of the Islamic calendar.'),
  E(IS, 624, '624 CE', 'Battle of Badr', 'First major battle between the Muslims and Quraysh.'),
  E(IS, 625, '625 CE', 'Battle of Uhud', 'A battle near Madinah with important lessons on discipline.'),
  E(IS, 627, '627 CE', 'Battle of the Trench', 'Madinah was defended against a large coalition (Khandaq).'),
  E(IS, 628, '628 CE', 'Treaty of Hudaybiyyah', 'A ten-year truce that opened the way for peaceful growth.'),
  E(IS, 630, '630 CE', 'Conquest of Makkah', 'The city was entered peacefully with a general amnesty.'),
  E(IS, 632, '632 CE', 'Passing of the Prophet ﷺ', 'Abu Bakr (RA) became the first caliph.'),
  E(IS, 661, '661 CE', 'End of the Rashidun Caliphate', 'The Umayyad dynasty began.'),
  E(IS, 711, '711–712 CE', 'Muhammad bin Qasim in Sindh', 'Arab forces arrived in Sindh, linking the region to the wider Muslim world.'),
  E(IS, 750, '750 CE', 'Abbasid Caliphate', 'The Abbasids replaced the Umayyads; Baghdad later became the capital.'),
  E(IS, 830, 'c. 830 CE', 'House of Wisdom', 'Baghdad’s centre of translation and science flourished under Caliph al-Ma’mun.'),
  E(IS, 1258, '1258 CE', 'Fall of Baghdad', 'The Mongols captured Baghdad, ending the Abbasid caliphate in the city.'),
  E(IS, 1526, '1526 CE', 'First Battle of Panipat', 'Babur defeated Ibrahim Lodi and founded the Mughal Empire.'),
];
const evNormWords = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]+/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !['with', 'from', 'into', 'this', 'that', 'first', 'second', 'pakistan', 'constitution', 'signed', 'passed', 'enacted', 'published'].includes(w));
const isDuplicateEvent = (x: Ev): boolean => {
  const xt = x.t.toLowerCase().trim();
  const xw = evNormWords(x.t);
  return EVENTS.some(y => {
    const yt = y.t.toLowerCase().trim();
    if (yt === xt) return true;
    if (y.y !== x.y) return false;
    const canonPhrases = ['indus waters treaty', 'lahore resolution', 'objectives resolution', '18th constitutional amendment', 'arpanet', 'intel 4004', 'turing', 'first constitution', '1973 constitution', 'world wide web', 'principia', 'hubble'];
    for (const p of canonPhrases) {
      if (xt.includes(p) && yt.includes(p)) return true;
    }
    if (y.track === x.track && xw.length >= 2) {
      const yw = new Set(evNormWords(y.t));
      const shared = xw.filter(w => yw.has(w)).length;
      if (shared >= 2) return true;
    }
    return false;
  });
};
const pushEventsUnique = (batch: Ev[]) => {
  for (const ev of batch) {
    if (!isDuplicateEvent(ev)) EVENTS.push(ev);
  }
};
pushEventsUnique(X_EVENTS);
pushEventsUnique(X2_EVENTS);
pushEventsUnique(X5_EVENTS);

import { X6_EVENTS } from '../expansions/expansionAllSections';
import { X7_EVENTS } from '../expansions/expansionAllSections2';
import { X8_EVENTS } from '../expansions/expansionAllSections3';
import { X9_EVENTS } from '../expansions/expansionAllSections4';
import { X10_EVENTS } from '../expansions/expansionAllSections5';
import { X11_EVENTS } from '../expansions/expansionAllSections6';
import { X12_EVENTS } from '../expansions/expansionAllSections7';
import { X13_EVENTS } from '../expansions/expansionAllSections8';
import { X14_EVENTS } from '../expansions/expansionAllSections9';
import { X19_EVENTS } from '../expansions/expansionV1154Nexus';
import { X20_EVENTS } from '../expansions/expansionV1160Atlas';
import { X21_EVENTS } from '../expansions/expansionV1161StudyPack';
pushEventsUnique([...X6_EVENTS, ...X7_EVENTS, ...X8_EVENTS, ...X9_EVENTS, ...X10_EVENTS, ...X11_EVENTS, ...X12_EVENTS, ...X13_EVENTS, ...X14_EVENTS, ...X19_EVENTS, ...X20_EVENTS, ...X21_EVENTS]);
