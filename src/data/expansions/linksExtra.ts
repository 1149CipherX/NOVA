// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXTRA LINKS — appended to USEFUL_LINKS / VERIFIED_LINKS in knowledge.ts.
// Every entry is a well-known public site. Websites move, change names and block
// some regions: if a link fails, search the site name or use the Wayback Machine.
// Opening any link needs a network connection — NOVA itself never fetches them.
// HOW TO ADD: append { t: 'Title', url: 'https://…', c: 'Category', d: 'short note' }.
// ═════════════════════════════════════════════════════════════════════════════
export interface ExtraLink { t: string; url: string; c: string; d?: string }

export const EXTRA_USEFUL_LINKS: ExtraLink[] = [
  // ── Study: maths ──
  { t: '3Blue1Brown', url: 'https://www.3blue1brown.com', c: 'Study', d: 'Visual intuition for calculus & linear algebra' },
  { t: 'Math is Fun', url: 'https://www.mathsisfun.com', c: 'Study', d: 'Plain-language maths explanations' },
  { t: 'GeoGebra', url: 'https://www.geogebra.org', c: 'Study', d: 'Graphs, geometry, conics & calculus tools' },
  { t: 'Symbolab', url: 'https://www.symbolab.com', c: 'Study', d: 'Step-by-step maths solver (check your own work first)' },
  { t: 'Wolfram MathWorld', url: 'https://mathworld.wolfram.com', c: 'Study', d: 'Encyclopaedia of mathematics' },
  { t: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu', c: 'Study', d: 'Free university lectures & problem sets' },
  { t: 'BBC Bitesize', url: 'https://www.bbc.co.uk/bitesize', c: 'Study', d: 'Revision summaries across subjects' },
  { t: 'CK-12', url: 'https://www.ck12.org', c: 'Study', d: 'Free flexbooks & practice' },
  { t: 'Coursera', url: 'https://www.coursera.org', c: 'Study', d: 'Courses with financial aid options' },
  { t: 'edX', url: 'https://www.edx.org', c: 'Study', d: 'University courses online' },
  { t: 'Crash Course', url: 'https://thecrashcourse.com', c: 'Study', d: 'Fast video overviews of many subjects' },

  // ── Science & space ──
  { t: 'HyperPhysics', url: 'https://hyperphysics.phy-astr.gsu.edu/hbase/index.html', c: 'Science & Space', d: 'Concept maps for physics topics' },
  { t: 'The Physics Classroom', url: 'https://www.physicsclassroom.com', c: 'Science & Space', d: 'Tutorials & interactives' },
  { t: 'Isaac Physics', url: 'https://isaacphysics.org', c: 'Science & Space', d: 'Free physics problem sets' },
  { t: 'NASA', url: 'https://www.nasa.gov', c: 'Science & Space', d: 'Missions, images, education' },
  { t: 'NASA Eyes on the Solar System', url: 'https://eyes.nasa.gov/apps/solar-system', c: 'Science & Space', d: '3D explorer of the solar system' },
  { t: 'Spot the Station', url: 'https://spotthestation.nasa.gov', c: 'Science & Space', d: 'When the ISS passes over you' },
  { t: 'ESA', url: 'https://www.esa.int', c: 'Science & Space', d: 'European Space Agency' },
  { t: 'CERN', url: 'https://home.cern', c: 'Science & Space', d: 'Particle physics & the LHC' },
  { t: 'SUPARCO', url: 'https://suparco.gov.pk', c: 'Science & Space', d: 'Pakistan’s space agency' },
  { t: 'Stellarium Web', url: 'https://stellarium-web.org', c: 'Science & Space', d: 'Online planetarium sky map' },
  { t: 'Britannica', url: 'https://www.britannica.com', c: 'Science & Space', d: 'Edited encyclopaedia' },

  // ── Earth & climate (companions to the Live Earth module) ──
  { t: 'Our World in Data', url: 'https://ourworldindata.org', c: 'Earth & Climate', d: 'Charts of real global statistics' },
  { t: 'Worldometer', url: 'https://www.worldometers.info', c: 'Earth & Climate', d: 'Live-style global counters (estimates)' },
  { t: 'Earth Nullschool', url: 'https://earth.nullschool.net', c: 'Earth & Climate', d: 'Animated global wind & ocean maps' },
  { t: 'Windy', url: 'https://www.windy.com', c: 'Earth & Climate', d: 'Weather layers & forecasts' },
  { t: 'USGS Earthquakes', url: 'https://earthquake.usgs.gov/earthquakes/map/', c: 'Earth & Climate', d: 'Recent quakes worldwide' },
  { t: 'NOAA Global CO₂ trends', url: 'https://gml.noaa.gov/ccgg/trends/', c: 'Earth & Climate', d: 'Atmospheric CO₂ record' },
  { t: 'NASA GISS Temperature', url: 'https://data.giss.nasa.gov/gistemp/', c: 'Earth & Climate', d: 'Global temperature data' },
  { t: 'NASA Earth Observatory', url: 'https://earthobservatory.nasa.gov', c: 'Earth & Climate', d: 'Satellite images of our planet' },
  { t: 'Global Forest Watch', url: 'https://www.globalforestwatch.org', c: 'Earth & Climate', d: 'Forest change monitoring' },
  { t: 'Electricity Maps', url: 'https://app.electricitymaps.com', c: 'Earth & Climate', d: 'Carbon intensity of power grids' },
  { t: 'IQAir Pakistan', url: 'https://www.iqair.com/pakistan', c: 'Earth & Climate', d: 'Air-quality index by city' },
  { t: 'Flightradar24', url: 'https://www.flightradar24.com', c: 'Earth & Climate', d: 'Live flights map' },
  { t: 'MarineTraffic', url: 'https://www.marinetraffic.com', c: 'Earth & Climate', d: 'Live ship positions' },
  { t: 'NDMA Pakistan', url: 'https://www.ndma.gov.pk', c: 'Earth & Climate', d: 'Disaster alerts & preparedness' },

  // ── English & Urdu ──
  { t: 'Oxford Learner’s Dictionaries', url: 'https://www.oxfordlearnersdictionaries.com', c: 'English & Urdu', d: 'Definitions with audio & examples' },
  { t: 'Cambridge Dictionary', url: 'https://dictionary.cambridge.org', c: 'English & Urdu', d: 'Learner-friendly dictionary' },
  { t: 'Merriam-Webster', url: 'https://www.merriam-webster.com', c: 'English & Urdu', d: 'Dictionary & thesaurus' },
  { t: 'Purdue OWL', url: 'https://owl.purdue.edu', c: 'English & Urdu', d: 'Writing, grammar & citation guides' },
  { t: 'British Council LearnEnglish', url: 'https://learnenglish.britishcouncil.org', c: 'English & Urdu', d: 'Free grammar & listening practice' },
  { t: 'Poetry Foundation', url: 'https://www.poetryfoundation.org', c: 'English & Urdu', d: 'Poems and poet biographies' },
  { t: 'SparkNotes', url: 'https://www.sparknotes.com', c: 'English & Urdu', d: 'Study guides for literature (read the text first)' },
  { t: 'Rekhta', url: 'https://www.rekhta.org', c: 'English & Urdu', d: 'Urdu poetry, ghazals & e-books' },
  { t: 'Urdu Wikipedia', url: 'https://ur.wikipedia.org', c: 'English & Urdu', d: 'Free encyclopaedia in Urdu' },
  { t: 'Wikisource', url: 'https://wikisource.org', c: 'English & Urdu', d: 'Free source texts' },

  // ── Books & reading ──
  { t: 'Open Library', url: 'https://openlibrary.org', c: 'Books & Reading', d: 'Search & borrow digital books' },
  { t: 'Standard Ebooks', url: 'https://standardebooks.org', c: 'Books & Reading', d: 'Well-formatted free public-domain ebooks' },
  { t: 'LibriVox', url: 'https://librivox.org', c: 'Books & Reading', d: 'Free public-domain audiobooks' },
  { t: 'Goodreads', url: 'https://www.goodreads.com', c: 'Books & Reading', d: 'Reviews & reading lists' },
  { t: 'Google Scholar', url: 'https://scholar.google.com', c: 'Books & Reading', d: 'Find academic papers' },
  { t: 'TED', url: 'https://www.ted.com', c: 'Books & Reading', d: 'Short talks on ideas worth sharing' },

  // ── Coding & CS ──
  { t: 'W3Schools', url: 'https://www.w3schools.com', c: 'Tech', d: 'Quick HTML/CSS/JS/Python references' },
  { t: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org', c: 'Tech', d: 'CS concepts & examples' },
  { t: 'Python Tutor', url: 'https://pythontutor.com', c: 'Tech', d: 'Step through Python code visually' },
  { t: 'VisuAlgo', url: 'https://visualgo.net', c: 'Tech', d: 'Animated algorithms & data structures' },
  { t: 'The Odin Project', url: 'https://www.theodinproject.com', c: 'Tech', d: 'Free full-stack curriculum' },
  { t: 'Codecademy', url: 'https://www.codecademy.com', c: 'Tech', d: 'Interactive coding lessons' },
  { t: 'Exercism', url: 'https://exercism.org', c: 'Tech', d: 'Practice with mentor feedback' },
  { t: 'LeetCode', url: 'https://leetcode.com', c: 'Tech', d: 'Coding interview practice' },
  { t: 'Codeforces', url: 'https://codeforces.com', c: 'Tech', d: 'Competitive programming contests' },
  { t: 'Kaggle', url: 'https://www.kaggle.com', c: 'Tech', d: 'Datasets & data-science learning' },
  { t: 'Scratch', url: 'https://scratch.mit.edu', c: 'Tech', d: 'Block-based programming' },
  { t: 'roadmap.sh', url: 'https://roadmap.sh', c: 'Tech', d: 'Step-by-step developer roadmaps' },
  { t: 'Nand2Tetris', url: 'https://www.nand2tetris.org', c: 'Tech', d: 'Build a computer from logic gates' },
  { t: 'Learn Git Branching', url: 'https://learngitbranching.js.org', c: 'Tech', d: 'Interactive Git tutorial' },
  { t: 'GitHub', url: 'https://github.com', c: 'Tech', d: 'Host code & contribute to open source' },
  { t: 'Stack Overflow', url: 'https://stackoverflow.com', c: 'Tech', d: 'Programming Q&A' },

  // ── Privacy & safety ──
  { t: 'OWASP', url: 'https://owasp.org', c: 'Privacy & Safety', d: 'Web security knowledge' },
  { t: 'EFF Surveillance Self-Defense', url: 'https://ssd.eff.org', c: 'Privacy & Safety', d: 'Practical digital-privacy guides' },
  { t: 'Bitwarden', url: 'https://bitwarden.com', c: 'Privacy & Safety', d: 'Open-source password manager' },
  { t: 'OverTheWire', url: 'https://overthewire.org', c: 'Privacy & Safety', d: 'Legal security practice games' },
  { t: 'TryHackMe', url: 'https://tryhackme.com', c: 'Privacy & Safety', d: 'Guided cyber-security labs' },

  // ── Entry tests & aid ──
  { t: 'NTS Pakistan', url: 'https://www.nts.org.pk', c: 'Entry Tests & Aid', d: 'National Testing Service' },
  { t: 'UET Lahore', url: 'https://www.uet.edu.pk', c: 'Entry Tests & Aid', d: 'ECAT & engineering admissions' },
  { t: 'PMDC', url: 'https://pmdc.pk', c: 'Entry Tests & Aid', d: 'Medical & dental regulator (MDCAT info)' },
  { t: 'PEEF Scholarships', url: 'https://www.peef.org.pk', c: 'Entry Tests & Aid', d: 'Punjab Educational Endowment Fund' },
  { t: 'GIKI', url: 'https://giki.edu.pk', c: 'Universities', d: 'Engineering residential university' },
  { t: 'Air University', url: 'https://www.au.edu.pk', c: 'Universities' },
  { t: 'Bahria University', url: 'https://www.bahria.edu.pk', c: 'Universities' },
  { t: 'Institute of Space Technology', url: 'https://www.ist.edu.pk', c: 'Universities', d: 'Aerospace & space science' },
  { t: 'Habib University', url: 'https://habib.edu.pk', c: 'Universities' },
  { t: 'Aga Khan University', url: 'https://www.aku.edu', c: 'Universities' },
  { t: 'SZABIST', url: 'https://szabist.edu.pk', c: 'Universities' },
  { t: 'IELTS', url: 'https://www.ielts.org', c: 'Entry Tests & Aid', d: 'English test for study abroad' },
  { t: 'TOEFL', url: 'https://www.ets.org/toefl', c: 'Entry Tests & Aid' },
  { t: 'College Board (SAT)', url: 'https://collegeboard.org', c: 'Entry Tests & Aid' },
  { t: 'DAAD', url: 'https://www.daad.de', c: 'Entry Tests & Aid', d: 'German study & scholarship portal' },
  { t: 'Türkiye Scholarships', url: 'https://turkiyeburslari.gov.tr', c: 'Entry Tests & Aid', d: 'Government scholarship programme' },

  // ── Careers & skills ──
  { t: 'NAVTTC', url: 'https://www.navttc.org', c: 'Careers & Skills', d: 'Technical & vocational training' },
  { t: 'Ignite (National Technology Fund)', url: 'https://www.ignite.org.pk', c: 'Careers & Skills', d: 'Tech training & startup support' },
  { t: 'P@SHA', url: 'https://www.pasha.org.pk', c: 'Careers & Skills', d: 'Pakistan Software Houses Association' },
  { t: 'Google Skillshop', url: 'https://skillshop.withgoogle.com', c: 'Careers & Skills', d: 'Free digital-marketing & tools courses' },
  { t: 'Upwork', url: 'https://www.upwork.com', c: 'Careers & Skills', d: 'Freelance marketplace' },
  { t: 'Fiverr', url: 'https://www.fiverr.com', c: 'Careers & Skills', d: 'Freelance marketplace' },

  // ── Pakistan references ──
  { t: 'Pakistan Code', url: 'https://pakistancode.gov.pk', c: 'Pakistan', d: 'Official laws of Pakistan' },
  { t: 'National Assembly of Pakistan', url: 'https://na.gov.pk', c: 'Pakistan' },
  { t: 'Senate of Pakistan', url: 'https://www.senate.gov.pk', c: 'Pakistan' },
  { t: 'Ministry of Foreign Affairs', url: 'https://mofa.gov.pk', c: 'Pakistan' },
  { t: 'Ministry of Federal Education', url: 'https://mofept.gov.pk', c: 'Pakistan' },
  { t: 'FBR', url: 'https://www.fbr.gov.pk', c: 'Pakistan', d: 'Federal Board of Revenue' },
  { t: 'Pakistan Railways', url: 'https://www.pakrail.gov.pk', c: 'Pakistan' },
  { t: 'Radio Pakistan', url: 'https://www.radio.gov.pk', c: 'Pakistan' },
  { t: 'Dawn', url: 'https://www.dawn.com', c: 'Pakistan', d: 'News (read critically; compare sources)' },
  { t: 'The Express Tribune', url: 'https://tribune.com.pk', c: 'Pakistan', d: 'News' },
  { t: 'Rescue 1122 (Punjab)', url: 'https://rescue.gov.pk', c: 'Pakistan', d: 'Emergency service' },
  { t: 'Edhi Foundation', url: 'https://edhi.org', c: 'Pakistan', d: 'Welfare & ambulance service' },

  // ── Faith ──
  { t: 'Tanzil', url: 'https://tanzil.net', c: 'Faith', d: 'Quran text & translations' },
  { t: 'Quranic Arabic Corpus', url: 'https://corpus.quran.com', c: 'Faith', d: 'Word-by-word grammar of the Quran' },

  // ── Health & wellbeing ──
  { t: 'Mayo Clinic', url: 'https://www.mayoclinic.org', c: 'Health', d: 'Reference medical information' },
  { t: 'CDC', url: 'https://www.cdc.gov', c: 'Health', d: 'Public-health guidance' },
  { t: 'Pakistan Red Crescent', url: 'https://www.prcs.org.pk', c: 'Health', d: 'First-aid & humanitarian services' },

  // ── Tools ──
  { t: 'Pomofocus', url: 'https://pomofocus.io', c: 'Tools', d: 'Simple Pomodoro timer' },
  { t: 'Obsidian', url: 'https://obsidian.md', c: 'Tools', d: 'Local-first note-taking' },
  { t: 'LibreOffice', url: 'https://www.libreoffice.org', c: 'Tools', d: 'Free office suite' },
  { t: 'GIMP', url: 'https://www.gimp.org', c: 'Tools', d: 'Free image editor' },
  { t: 'Krita', url: 'https://krita.org', c: 'Tools', d: 'Free digital painting' },
  { t: 'Audacity', url: 'https://www.audacityteam.org', c: 'Tools', d: 'Free audio editor' },
  { t: 'VLC', url: 'https://www.videolan.org', c: 'Tools', d: 'Plays almost any media' },
  { t: 'F-Droid', url: 'https://f-droid.org', c: 'Tools', d: 'Open-source Android apps' },
  { t: 'CyberChef', url: 'https://gchq.github.io/CyberChef/', c: 'Tech', d: 'Swiss-army cipher, encoding & hash workbench' },
  { t: 'Regex101', url: 'https://regex101.com', c: 'Tech', d: 'Interactive regular expression tester' },
  { t: 'Linux Journey', url: 'https://linuxjourney.com', c: 'Tech', d: 'Friendly Linux command-line & shell tracks' },
  { t: 'Devhints', url: 'https://devhints.io', c: 'Tech', d: 'Concise coding & shell cheatsheets' },
  { t: 'Can I Use', url: 'https://caniuse.com', c: 'Tech', d: 'Web API & browser compatibility tables' },
  { t: 'Real Python', url: 'https://realpython.com', c: 'Tech', d: 'In-depth Python articles & tutorials' },
  { t: 'HackerOne', url: 'https://www.hackerone.com', c: 'Privacy & Safety', d: 'Coordinated vulnerability disclosure platform' },
  { t: 'Cloudflare Radar', url: 'https://radar.cloudflare.com', c: 'Privacy & Safety', d: 'Global internet traffic & security insights' },
  { t: 'Brilliant', url: 'https://brilliant.org', c: 'Study', d: 'Visual interactive math & CS puzzles' },
  { t: 'Purplemath', url: 'https://www.purplemath.com', c: 'Study', d: 'Algebra lessons worked step by step' },
  { t: 'Feynman Lectures on Physics', url: 'https://www.feynmanlectures.caltech.edu', c: 'Science & Space', d: 'Classic physics lectures free online' },
  { t: 'arXiv', url: 'https://arxiv.org', c: 'Science & Space', d: 'Open-access physics, math & CS research papers' },
  { t: 'TED-Ed', url: 'https://ed.ted.com', c: 'Study', d: 'Short animated lessons across school subjects' },
  { t: 'Sabaq Foundation', url: 'https://www.sabaq.pk', c: 'Study', d: 'Pakistani board video lectures (FSc/HSSC)' },
  { t: 'IlmKiDunya', url: 'https://www.ilmkidunya.com', c: 'Study', d: 'Pakistani board news, datesheets & notes' },
  { t: 'Virtual University of Pakistan', url: 'https://www.vu.edu.pk', c: 'Universities', d: 'HEC-recognised distance learning & CS lectures' },
  { t: 'HEC Digital Library', url: 'http://www.digitallibrary.edu.pk', c: 'Universities', d: 'Academic journals & e-resources for Pakistani students' },
  { t: 'e-Rozgaar Punjab', url: 'https://erozgaar.pitb.gov.pk', c: 'Careers & Skills', d: 'PITB digital & freelancing training portal' },
  { t: 'National Library of Pakistan', url: 'https://nlp.gov.pk', c: 'Books & Reading', d: 'National archive & catalogue in Islamabad' },
  { t: 'WordReference', url: 'https://www.wordreference.com', c: 'English & Urdu', d: 'Conjugations, idioms & multilingual forums' },
  { t: 'Vocabulary.com', url: 'https://www.vocabulary.com/dictionary/', c: 'English & Urdu', d: 'Adaptive word meanings & usage notes' },
  { t: 'IslamiCity', url: 'https://www.islamicity.org', c: 'Faith', d: 'Quran search, prayer guide & articles' },
  { t: 'MedlinePlus', url: 'https://medlineplus.gov', c: 'Health', d: 'Plain-language medical encyclopaedia (NIH)' },
  { t: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov', c: 'Health', d: 'Biomedical research literature index' },
  { t: 'OpenStreetMap', url: 'https://www.openstreetmap.org', c: 'Earth & Climate', d: 'Open collaborative world map' },
];

export const EXTRA_VERIFIED_LINKS: ExtraLink[] = [
  // ── Official (Pakistan) ──
  { t: 'Punjab Government', url: 'https://www.punjab.gov.pk', c: 'Official' },
  { t: 'Government of Sindh', url: 'https://www.sindh.gov.pk', c: 'Official' },
  { t: 'Government of Khyber Pakhtunkhwa', url: 'https://kp.gov.pk', c: 'Official' },
  { t: 'Government of Balochistan', url: 'https://balochistan.gov.pk', c: 'Official' },
  { t: 'Ministry of Federal Education', url: 'https://mofept.gov.pk', c: 'Official' },
  { t: 'National Assembly', url: 'https://na.gov.pk', c: 'Official' },
  { t: 'Senate of Pakistan', url: 'https://www.senate.gov.pk', c: 'Official' },
  { t: 'Pakistan Code (laws)', url: 'https://pakistancode.gov.pk', c: 'Official', d: 'Government law database' },
  { t: 'State Bank of Pakistan', url: 'https://www.sbp.org.pk', c: 'Official' },
  { t: 'Pakistan Bureau of Statistics', url: 'https://www.pbs.gov.pk', c: 'Official' },
  { t: 'FBR', url: 'https://www.fbr.gov.pk', c: 'Official' },
  { t: 'SECP', url: 'https://www.secp.gov.pk', c: 'Official', d: 'Securities & Exchange Commission' },
  { t: 'NDMA', url: 'https://www.ndma.gov.pk', c: 'Official', d: 'Disaster management' },
  { t: 'Pakistan Engineering Council', url: 'https://www.pec.org.pk', c: 'Official', d: 'Engineering accreditation' },
  { t: 'PMDC', url: 'https://pmdc.pk', c: 'Official', d: 'Medical & dental council' },
  { t: 'SUPARCO', url: 'https://suparco.gov.pk', c: 'Official' },
  { t: 'Ministry of Foreign Affairs', url: 'https://mofa.gov.pk', c: 'Official' },
  { t: 'ISPR', url: 'https://www.ispr.gov.pk', c: 'Official' },

  // ── Education ──
  { t: 'GIKI', url: 'https://giki.edu.pk', c: 'Education' },
  { t: 'FAST NUCES', url: 'https://nu.edu.pk', c: 'Education' },
  { t: 'COMSATS University', url: 'https://www.comsats.edu.pk', c: 'Education' },
  { t: 'PIEAS', url: 'https://www.pieas.edu.pk', c: 'Education' },
  { t: 'UET Lahore', url: 'https://www.uet.edu.pk', c: 'Education' },
  { t: 'NED University', url: 'https://www.neduet.edu.pk', c: 'Education' },
  { t: 'University of the Punjab', url: 'https://pu.edu.pk', c: 'Education' },
  { t: 'Aga Khan University', url: 'https://www.aku.edu', c: 'Education' },
  { t: 'UNESCO', url: 'https://www.unesco.org', c: 'Education' },

  // ── International / standards (trusted organisations) ──
  { t: 'United Nations', url: 'https://www.un.org', c: 'International' },
  { t: 'UNICEF Pakistan', url: 'https://www.unicef.org/pakistan', c: 'International' },
  { t: 'World Bank', url: 'https://www.worldbank.org', c: 'International' },
  { t: 'CIA World Factbook', url: 'https://www.cia.gov/the-world-factbook/', c: 'International', d: 'Country facts (US government publication)' },

  // ── Science & data ──
  { t: 'NASA', url: 'https://www.nasa.gov', c: 'Science' },
  { t: 'ESA', url: 'https://www.esa.int', c: 'Science' },
  { t: 'CERN', url: 'https://home.cern', c: 'Science' },
  { t: 'NOAA', url: 'https://www.noaa.gov', c: 'Science' },
  { t: 'USGS', url: 'https://www.usgs.gov', c: 'Science' },
  { t: 'NIST', url: 'https://www.nist.gov', c: 'Science' },
  { t: 'Smithsonian', url: 'https://www.si.edu', c: 'Science' },

  // ── Tech standards ──
  { t: 'W3C', url: 'https://www.w3.org', c: 'Tech', d: 'Web standards' },
  { t: 'IETF', url: 'https://www.ietf.org', c: 'Tech', d: 'Internet engineering standards' },
  { t: 'IEEE', url: 'https://www.ieee.org', c: 'Tech' },
  { t: 'Python.org', url: 'https://www.python.org', c: 'Tech', d: 'Official Python home' },
  { t: 'OWASP', url: 'https://owasp.org', c: 'Tech', d: 'Web application security' },

  // ── Archives & libraries ──
  { t: 'Library of Congress', url: 'https://www.loc.gov', c: 'Archive' },
  { t: 'British Library', url: 'https://www.bl.uk', c: 'Archive' },
  { t: 'Open Library', url: 'https://openlibrary.org', c: 'Archive', d: 'Internet Archive’s book catalogue' },
  { t: 'Project Gutenberg', url: 'https://www.gutenberg.org', c: 'Archive', d: 'Free public-domain books' },
  { t: 'Wikisource', url: 'https://wikisource.org', c: 'Archive' },

  // ── Faith ──
  { t: 'Tanzil', url: 'https://tanzil.net', c: 'Faith', d: 'Quran text project' },

  // ── Health ──
  { t: 'Pakistan Red Crescent', url: 'https://www.prcs.org.pk', c: 'Health' },
  { t: 'CDC', url: 'https://www.cdc.gov', c: 'Health' },
];
