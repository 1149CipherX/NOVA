import { X_HADITH, X_DUAS, X_ISLAMIC_TOPICS } from '../expansions/contentExtra';
import { X_FAITH_TOPICS } from '../expansions/expansion';
// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · FAITH LIBRARY — verses, hadith, duas, halal guide, study topics
// ═════════════════════════════════════════════════════════════════════════════
// WHERE THIS APPEARS: the Quran & Islamic Studies module, one tab per list.
// Accuracy is a duty here — double-check Arabic text, references and
// translations against a mushaf / sunnah.com before adding. Where scholars
// differ, say so in the copy (see HALAL_GUIDE 'caution' entries).
//
// VERSES (Verses tab — Arabic renders RTL automatically)
//   { ref: 'Ad-Duha 93:3', ar: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ',
//     tr: 'Ma wadda-aka rabbuka wa ma qala', en: 'Your Lord has not forsaken you, nor is He displeased.' },
//
// HADITH (Hadith tab — `ar` is optional)
//   { en: 'Translation text.', src: 'Bukhari 6018' },
//
// DUAS (Duas tab)
//   { name: 'When to recite', ar: '…', tr: 'transliteration', en: 'Meaning (ref)' },
//
// HALAL_GUIDE (Halal tab) — status drives the chip colour:
//   { t: 'Item', status: 'halal' | 'haram' | 'caution', note: 'Why / what to check.' },
//
// ISLAMIC_TOPICS (Studies tab accordions)
//   { t: 'Topic', points: ['Bullet 1', 'Bullet 2'] },
//
// The reading goal + prayer estimates are computed elsewhere:
//   goal/log  → src/modules/Faith.tsx (nova_quran_goal / nova_quran_log)
//   timings   → src/lib/prayer.ts (estimatePrayerTimes — clearly an estimate)
// ═════════════════════════════════════════════════════════════════════════════

export interface Verse { ref: string; ar: string; tr: string; en: string }
export const VERSES: Verse[] = [
  { ref: 'Al-Fatiha 1:1', ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', tr: 'Bismillahir-Rahmanir-Raheem', en: 'In the name of Allah, the Most Gracious, the Most Merciful.' },
  { ref: 'Al-Fatiha 1:2', ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', tr: 'Alhamdu lillahi Rabbil-aalameen', en: 'All praise is for Allah, Lord of all worlds.' },
  { ref: 'Al-Fatiha 1:3', ar: 'الرَّحْمَٰنِ الرَّحِيمِ', tr: 'Ar-Rahmanir-Raheem', en: 'The Most Gracious, the Most Merciful.' },
  { ref: 'Al-Fatiha 1:4', ar: 'مَالِكِ يَوْمِ الدِّينِ', tr: 'Maliki yawmid-deen', en: 'Master of the Day of Judgement.' },
  { ref: 'Al-Fatiha 1:5', ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', tr: 'Iyyaka nabudu wa iyyaka nastaeen', en: 'You alone we worship, and You alone we ask for help.' },
  { ref: 'Al-Fatiha 1:6', ar: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', tr: 'Ihdinas-siratal-mustaqeem', en: 'Guide us along the straight path.' },
  { ref: 'Al-Fatiha 1:7', ar: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', tr: 'Siratal-lazeena an-amta alayhim ghayril-maghdoobi alayhim wa lad-daalleen', en: 'The path of those You have blessed — not of those who earned anger, nor of those who went astray.' },
  { ref: 'Al-Ikhlas 112:1', ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ', tr: 'Qul huwa Allahu ahad', en: 'Say: He is Allah, the One.' },
  { ref: 'Al-Ikhlas 112:2', ar: 'اللَّهُ الصَّمَدُ', tr: 'Allahus-samad', en: 'Allah, the Eternal Refuge.' },
  { ref: 'Al-Ikhlas 112:3', ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', tr: 'Lam yalid wa lam yoolad', en: 'He neither begets nor is born.' },
  { ref: 'Al-Ikhlas 112:4', ar: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', tr: 'Wa lam yakun lahu kufuwan ahad', en: 'And there is none comparable to Him.' },
  { ref: 'Al-Asr 103:1', ar: 'وَالْعَصْرِ', tr: 'Wal-asr', en: 'By time,' },
  { ref: 'Al-Asr 103:2', ar: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ', tr: 'Innal-insana lafee khusr', en: 'Indeed, humanity is in loss,' },
  { ref: 'Al-Asr 103:3', ar: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', tr: 'Illal-lazeena aamanoo wa amilus-saalihaati wa tawaasaw bil-haqqi wa tawaasaw bis-sabr', en: 'Except those who believe, do good, urge one another to truth, and urge one another to patience.' },
  { ref: 'Al-Kauthar 108:1', ar: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', tr: 'Inna aataynakal-kawthar', en: 'Indeed, We have granted you abundance.' },
  { ref: 'Al-Kauthar 108:2', ar: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', tr: 'Fasalli lirabbika wanhar', en: 'So pray to your Lord and sacrifice.' },
  { ref: 'Al-Kauthar 108:3', ar: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', tr: 'Inna shani-aka huwal-abtar', en: 'Indeed, your enemy is the one cut off.' },
  { ref: 'Al-Baqarah 2:255 (Ayat-ul-Kursi, opening)', ar: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ', tr: 'Allahu la ilaha illa huwal-hayyul-qayyoom', en: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all.' },
  { ref: 'Al-Baqarah 2:286 (excerpt)', ar: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', tr: 'La yukallifullahu nafsan illa wus-aha', en: 'Allah does not burden a soul beyond what it can bear.' },
  { ref: 'Ash-Sharh 94:5–6', ar: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا', tr: 'Fa-inna ma-al-usri yusra, inna ma-al-usri yusra', en: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.' },
  { ref: 'Al-Baqarah 2:153', ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ', tr: 'Ya ayyuhallazeena aamanus-taeenu bis-sabri was-salah; innallaha ma-as-sabireen', en: 'O you who believe, seek help through patience and prayer. Indeed, Allah is with the patient.' },
  { ref: 'Ar-Ra‘d 13:28', ar: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', tr: 'Ala bizikrillahi tatmainnul-quloob', en: 'Unquestionably, by the remembrance of Allah hearts are assured.' },
  { ref: 'Ta-Ha 20:114 (excerpt)', ar: 'وَقُل رَّبِّ زِدْنِي عِلْمًا', tr: 'Wa qul Rabbi zidni ilma', en: 'And say: My Lord, increase me in knowledge.' },
  { ref: 'Al-Hujurat 49:13 (excerpt)', ar: 'إِنَّ أَكْرَمَكُمْ عِندَ اللَّهِ أَتْقَاكُمْ', tr: 'Inna akramakum indallahi atqakum', en: 'Indeed, the most noble of you in the sight of Allah is the most righteous of you.' },
];

export interface Hadith { ar?: string; en: string; src: string }
export const HADITH: Hadith[] = [
  { ar: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ', en: 'Actions are judged only by intentions, and everyone gets what they intended.', src: 'Bukhari 1, Muslim 1907' },
  { en: 'The best of you are those who learn the Quran and teach it.', src: 'Bukhari 5027' },
  { en: 'None of you truly believes until he loves for his brother what he loves for himself.', src: 'Bukhari 13, Muslim 45' },
  { en: 'Whoever believes in Allah and the Last Day should speak good or remain silent.', src: 'Bukhari 6018' },
  { en: 'The strong person is not the good wrestler; the strong one controls himself when angry.', src: 'Bukhari 6114' },
  { en: 'Make things easy and do not make them difficult; give glad tidings and do not repel.', src: 'Bukhari 69' },
  { en: 'Seeking knowledge is an obligation upon every Muslim.', src: 'Ibn Majah 224' },
  { en: 'The most beloved deeds to Allah are the most consistent, even if small.', src: 'Bukhari 6464' },
  { en: 'He is not one of us who does not show mercy to our young and respect to our elders.', src: 'Tirmidhi 1919' },
  { en: 'A good word is charity.', src: 'Bukhari 2989' },
  { en: 'Cleanliness is half of faith.', src: 'Muslim 223' },
  { en: 'Modesty (haya) brings nothing except good.', src: 'Bukhari 6117, Muslim 37' },
  { en: 'Whoever treads a path in search of knowledge, Allah makes easy for him a path to Paradise.', src: 'Muslim 2699' },
  { en: 'Part of the perfection of a person’s Islam is leaving alone that which does not concern him.', src: 'Tirmidhi 2317' },
];

export interface Dua { name: string; ar: string; tr: string; en: string }
export const DUAS: Dua[] = [
  { name: 'Before studying', ar: 'رَبِّ زِدْنِي عِلْمًا', tr: 'Rabbi zidni ilma', en: 'My Lord, increase me in knowledge. (20:114)' },
  { name: 'When a task feels hard', ar: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', tr: 'Rabbish-rah li sadri wa yassir li amri', en: 'My Lord, expand my chest and ease my task. (20:25–26)' },
  { name: 'Before an exam', ar: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا', tr: 'Allahumma la sahla illa ma ja-altahu sahla', en: 'O Allah, nothing is easy except what You make easy.' },
  { name: 'Morning & evening', ar: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ', tr: 'Hasbiyallahu la ilaha illa huwa alayhi tawakkalt', en: 'Allah is sufficient for me; in Him I place my trust. (9:129)' },
  { name: 'For parents', ar: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', tr: 'Rabbir-hamhuma kama rabbayani sagheera', en: 'My Lord, have mercy on them as they raised me when small. (17:24)' },
  { name: 'Seeking good in both worlds', ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً', tr: 'Rabbana aatina fid-dunya hasanatan wa fil-akhirati hasanah', en: 'Our Lord, give us good in this world and good in the Hereafter. (2:201)' },
  { name: 'When anxious', ar: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', tr: 'Ala bizikrillahi tatmainnul-quloob', en: 'Surely in the remembrance of Allah do hearts find rest. (13:28)' },
  { name: 'Steadfastness', ar: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا', tr: 'Rabbana la tuzigh quloobana ba-da iz hadaytana', en: 'Our Lord, do not let our hearts deviate after You have guided us. (3:8)' },
  { name: 'Beneficial knowledge', ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا', tr: 'Allahumma inni as-aluka ilman nafi-an wa rizqan tayyiban wa amalan mutaqabbalan', en: 'O Allah, I ask You for beneficial knowledge, good provision, and accepted deeds. (Ibn Majah 925)' },
  { name: 'Seeking patience & firmness', ar: 'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا', tr: 'Rabbana afrigh alayna sabran wa thabbit aqdamana', en: 'Our Lord, pour upon us patience and plant firmly our feet. (2:250)' },
  { name: 'Leaving home', ar: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'Bismillahi tawakkaltu alallahi wa la hawla wa la quwwata illa billah', en: 'In the name of Allah, I place my trust in Allah; there is no power or strength except through Allah. (Abu Dawud 5095)' },
];

export interface HalalItem { t: string; status: 'halal' | 'haram' | 'caution'; note: string }
export const HALAL_GUIDE: HalalItem[] = [
  { t: 'Meat from a verified halal source', status: 'halal', note: 'Zabiha with tasmiyah by a Muslim.' },
  { t: 'Fish & seafood', status: 'halal', note: 'Fish with scales agreed upon; other seafood differs by school — ask a scholar.' },
  { t: 'Gelatin (unspecified source)', status: 'caution', note: 'Often porcine; look for bovine-halal or plant alternatives.' },
  { t: 'Alcohol in any drink', status: 'haram', note: 'Intoxicants are prohibited in any quantity.' },
  { t: 'Interest-based loans (riba)', status: 'haram', note: 'Explore qarz-e-hasana and Islamic banking windows.' },
  { t: 'E-numbers E120, E441, E542', status: 'caution', note: 'Can be animal-derived; verify source with manufacturer.' },
  { t: 'Cheese with microbial rennet', status: 'halal', note: 'Plant/microbial rennet is fine; animal rennet needs verification.' },
  { t: 'Gambling & prize-draw purchases', status: 'haram', note: 'Paying for a chance at a prize is maisir.' },
  { t: 'Freelance income (honest work)', status: 'halal', note: 'Halal work, honest delivery, fair pricing.' },
  { t: 'Dropshipping unknown products', status: 'caution', note: 'Selling what you don’t own/verify involves gharar — structure carefully.' },
  { t: 'Music-income content debate', status: 'caution', note: 'Scholars differ on instruments; consult your trusted scholarship.' },
  { t: 'Plagiarised assignments for pay', status: 'haram', note: 'Deception (ghish) — “whoever deceives is not of us” (Muslim).' },
];

export const ISLAMIC_TOPICS: { t: string; points: string[] }[] = [
  { t: 'Tawheed (Oneness)', points: ['Rububiyyah: Allah alone is Lord and Sustainer.', 'Uluhiyyah: worship is directed to Allah alone.', 'Asma wa Sifat: His names and attributes are unique.'] },
  { t: 'Seerah milestones', points: ['Birth: 571 CE, Makkah. First revelation: 610 CE, Cave Hira.', 'Hijrah to Madinah: 622 CE — year 1 AH.', 'Badr 2 AH · Uhud 3 AH · Hudaybiyyah 6 AH · Fath Makkah 8 AH.', 'Farewell pilgrimage & sermon: 10 AH.'] },
  { t: 'Pillars of Iman', points: ['Belief in Allah, His angels, His books, His messengers.', 'The Last Day and divine decree (qadr), good and bad.'] },
  { t: 'Sources of guidance', points: ['Quran: primary, preserved, recited in worship.', 'Sunnah: explains and demonstrates the Quran.', 'Ijma & qiyas: scholarly consensus and analogy in fiqh.'] },
  { t: 'Character of a believer', points: ['Truthfulness, amanah, haya (modesty).', 'Rights of parents, neighbours, and the weak.', 'Cleanliness of body, wealth, and speech.'] },
  { t: 'Knowledge & action', points: ['Ilm without amal is a burden; amal without ilm is drift.', 'Consistency beats intensity (Bukhari 6464).', 'Teach what you learn — zakat of knowledge.'] },
];

// Extra content (src/data/contentExtra.ts)
const normFaith = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
HADITH.push(...X_HADITH.filter(x => !HADITH.some(y => y.src === x.src || normFaith(y.en) === normFaith(x.en))));
DUAS.push(...X_DUAS.filter(x => !DUAS.some(y => y.ar === x.ar)));
ISLAMIC_TOPICS.push(...X_ISLAMIC_TOPICS.filter(x => !ISLAMIC_TOPICS.some(y => y.t === x.t)));
ISLAMIC_TOPICS.push(...X_FAITH_TOPICS.filter(x => !ISLAMIC_TOPICS.some(y => y.t === x.t)));

import { X6_VERSES, X6_HADITH, X6_DUAS, X6_HALAL_GUIDE, X6_ISLAMIC_TOPICS } from '../expansions/expansionAllSections';
import { X7_VERSES, X7_HADITH, X7_DUAS, X7_HALAL_GUIDE, X7_ISLAMIC_TOPICS } from '../expansions/expansionAllSections2';
import { X8_VERSES, X8_HADITH, X8_DUAS, X8_HALAL_GUIDE, X8_ISLAMIC_TOPICS } from '../expansions/expansionAllSections3';
import { X9_VERSES, X9_HADITH, X9_DUAS, X9_HALAL_GUIDE, X9_ISLAMIC_TOPICS } from '../expansions/expansionAllSections4';
import { X10_VERSES, X10_HADITH, X10_DUAS, X10_HALAL_GUIDE, X10_ISLAMIC_TOPICS } from '../expansions/expansionAllSections5';
import { X11_VERSES, X11_HADITH, X11_DUAS, X11_HALAL_GUIDE, X11_ISLAMIC_TOPICS } from '../expansions/expansionAllSections6';
import { X12_VERSES, X12_HADITH, X12_DUAS, X12_HALAL_GUIDE, X12_ISLAMIC_TOPICS } from '../expansions/expansionAllSections7';
import { X13_VERSES, X13_HADITH, X13_DUAS, X13_HALAL_GUIDE, X13_ISLAMIC_TOPICS } from '../expansions/expansionAllSections8';
import { X14_VERSES, X14_HADITH, X14_DUAS, X14_HALAL_GUIDE, X14_ISLAMIC_TOPICS } from '../expansions/expansionAllSections9';
VERSES.push(...[...X6_VERSES, ...X7_VERSES, ...X8_VERSES, ...X9_VERSES, ...X10_VERSES, ...X11_VERSES, ...X12_VERSES, ...X13_VERSES, ...X14_VERSES].filter(x => !VERSES.some(y => normFaith(y.ref) === normFaith(x.ref))));
HADITH.push(...[...X6_HADITH, ...X7_HADITH, ...X8_HADITH, ...X9_HADITH, ...X10_HADITH, ...X11_HADITH, ...X12_HADITH, ...X13_HADITH, ...X14_HADITH].filter(x => !HADITH.some(y => y.src === x.src || normFaith(y.en) === normFaith(x.en))));
DUAS.push(...[...X6_DUAS, ...X7_DUAS, ...X8_DUAS, ...X9_DUAS, ...X10_DUAS, ...X11_DUAS, ...X12_DUAS, ...X13_DUAS, ...X14_DUAS].filter(x => !DUAS.some(y => normFaith(y.name) === normFaith(x.name) || y.ar === x.ar)));
HALAL_GUIDE.push(...[...X6_HALAL_GUIDE, ...X7_HALAL_GUIDE, ...X8_HALAL_GUIDE, ...X9_HALAL_GUIDE, ...X10_HALAL_GUIDE, ...X11_HALAL_GUIDE, ...X12_HALAL_GUIDE, ...X13_HALAL_GUIDE, ...X14_HALAL_GUIDE].filter(x => !HALAL_GUIDE.some(y => normFaith(y.t) === normFaith(x.t))));
ISLAMIC_TOPICS.push(...[...X6_ISLAMIC_TOPICS, ...X7_ISLAMIC_TOPICS, ...X8_ISLAMIC_TOPICS, ...X9_ISLAMIC_TOPICS, ...X10_ISLAMIC_TOPICS, ...X11_ISLAMIC_TOPICS, ...X12_ISLAMIC_TOPICS, ...X13_ISLAMIC_TOPICS, ...X14_ISLAMIC_TOPICS].filter(x => !ISLAMIC_TOPICS.some(y => normFaith(y.t) === normFaith(x.t))));
