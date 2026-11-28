// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXTRA CONTENT — appended (de-duplicated) to existing arrays:
//   QUOTES, PSYCH, ETHIC_SCENARIOS, AID_CHECKLIST  → knowledge.ts
//   HADITH, DUAS, ISLAMIC_TOPICS                   → faith.ts
//   VOCAB                                          → learn.ts
//   URDU_DICT                                      → toolsData.ts
// Quotes marked “attributed” are widely credited to the person but not always
// traceable to a primary source. Religious texts: verify wording with a trusted
// printed edition/scholar before quoting formally.
// ═════════════════════════════════════════════════════════════════════════════

export const X_QUOTES = [
  { q: 'Education is the most powerful weapon which you can use to change the world.', by: 'Nelson Mandela (attributed)' },
  { q: 'The important thing is not to stop questioning.', by: 'Albert Einstein (Life, 1955)' },
  { q: 'If I have seen further, it is by standing on the shoulders of giants.', by: 'Isaac Newton (letter, 1675)' },
  { q: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant, summarising Aristotle' },
  { q: 'Nothing in life is to be feared, it is only to be understood.', by: 'Marie Curie (attributed)' },
  { q: 'One child, one teacher, one book and one pen can change the world.', by: 'Malala Yousafzai (UN, 2013)' },
  { q: 'The first principle is that you must not fool yourself — and you are the easiest person to fool.', by: 'Richard Feynman (1974)' },
  { q: 'The best way to predict the future is to invent it.', by: 'Alan Kay' },
  { q: 'Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.', by: 'A. P. J. Abdul Kalam (attributed)' },
  { q: 'Faith, Unity, Discipline.', by: 'Quaid-e-Azam Muhammad Ali Jinnah — national motto' },
  { q: 'No nation can rise to the height of glory unless your women are side by side with you.', by: 'Quaid-e-Azam (attributed, 1944)' },
  { q: 'Indeed, with hardship comes ease.', by: 'Quran 94:5–6' },
  { q: 'The best of you are those who are best to their families.', by: 'Prophet Muhammad ﷺ (Tirmidhi 3895)' },
  { q: 'خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے، خدا بندے سے خود پوچھے بتا تیری رضا کیا ہے', by: 'Allama Iqbal (Bal-e-Jibril) — Raise your self so high that God asks, “What is your wish?”' },
  { q: 'We cannot solve problems with the same thinking we used to create them.', by: 'Often credited to Einstein (unverified)' },
];

export const X_PSYCH = [
  { t: 'Spacing effect', c: 'Learning', d: 'Memory lasts longer when study sessions are spread out over time instead of crammed.' },
  { t: 'Testing effect (retrieval practice)', c: 'Learning', d: 'Recalling information from memory strengthens it more than re-reading it.' },
  { t: 'Interleaving', c: 'Learning', d: 'Mixing different topics or problem types while practising improves later transfer, even though it feels harder.' },
  { t: 'Cognitive load', c: 'Learning', d: 'Working memory is limited; breaking material into chunks and removing distractions helps you learn.' },
  { t: 'Illusion of competence', c: 'Learning', d: 'Re-reading feels fluent, so we overestimate how much we know. Self-testing reveals the truth.' },
  { t: 'Sunk-cost fallacy', c: 'Bias', d: 'Continuing something only because you already invested time or money, even when it no longer makes sense.' },
  { t: 'Anchoring', c: 'Bias', d: 'The first number or idea you see pulls later judgements toward it.' },
  { t: 'Availability heuristic', c: 'Bias', d: 'Vivid or recent examples feel more common than they really are.' },
  { t: 'Halo effect', c: 'Bias', d: 'One positive trait (looks, fame) colours our judgement of unrelated traits.' },
  { t: 'Survivorship bias', c: 'Bias', d: 'We study the successes that remain and forget the many failures that left no trace.' },
  { t: 'Self-serving bias', c: 'Bias', d: 'We credit ourselves for successes and blame circumstances for failures.' },
  { t: 'Planning fallacy', c: 'Bias', d: 'We underestimate how long tasks take. Add buffer time to every plan.' },
  { t: 'Flow', c: 'Motivation', d: 'A state of deep absorption when a task’s challenge matches your skill and goals are clear.' },
  { t: 'Growth mindset', c: 'Motivation', d: 'Believing abilities can improve with effort and good strategies, which changes how you respond to setbacks.' },
  { t: 'Implementation intentions', c: 'Motivation', d: '“If situation X, then I will do Y” plans make follow-through more likely than vague goals.' },
];

export const X_ETHIC_SCENARIOS = [
  { sit: 'You notice a classmate’s project is copied from the internet, and the teacher is praising it.', opts: ['Say nothing — not your business', 'Talk to the classmate first, then involve the teacher if needed', 'Post about it publicly'], best: 1, why: 'Speaking privately first is fair and gives them a chance to correct course; public shaming harms without helping.' },
  { sit: 'The shopkeeper gives you Rs 500 extra change by mistake.', opts: ['Keep it — it was their mistake', 'Return it politely', 'Keep half'], best: 1, why: 'Amanah (trust) means returning what is not yours; honesty is worth more than the money.' },
  { sit: 'A group chat shares a shocking, unverified rumour about a teacher.', opts: ['Forward it — others will check', 'Don’t forward; ask for a source', 'Forward with “not sure if true”'], best: 1, why: 'Spreading unverified claims can seriously harm a person; check first and say nothing if you cannot.' },
  { sit: 'You find a wallet with an ID inside.', opts: ['Keep the cash and throw it away', 'Contact the owner or hand it to a responsible authority', 'Leave it where it is'], best: 1, why: 'Returning lost property is a duty of trust; using the ID details to reach the owner is reasonable.' },
  { sit: 'Your friend asks to borrow your login for a paid learning platform.', opts: ['Share it — it’s harmless', 'Decline; point them to free or student options', 'Share, but change the password later'], best: 1, why: 'Sharing accounts usually violates terms and weakens your security; free alternatives exist.' },
];

export const X_AID_CHECKLIST = [
  'Domicile certificate and, if required, a fee-concession/need-based income certificate',
  'Recent passport-size photographs (check each university’s size/background rule)',
  'Scan of each document at the exact format/size the portal asks for',
  'A draft of your scholarship/need-based essay — write it early, then edit',
  'Names and contact details of two referees (teachers) and ask permission first',
  'A list of every application deadline — verify only on the university’s own site',
  'A bank/payment method for application fees and test registration',
  'A copy of your results, test score cards and any certificates in one folder',
];

export const X_HADITH = [
  { ar: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', en: 'None of you truly believes until he loves for his brother what he loves for himself.', src: 'Bukhari 13, Muslim 45' },
  { ar: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ', en: 'Whoever believes in Allah and the Last Day should speak good or keep silent.', src: 'Bukhari 6018, Muslim 47' },
  { ar: 'الدِّينُ النَّصِيحَةُ', en: 'The religion is sincere advice (well-wishing).', src: 'Muslim 55' },
  { ar: 'لَا تَغْضَبْ', en: 'Do not become angry. (Advice to a man who asked for counsel.)', src: 'Bukhari 6116' },
  { ar: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ صَدَقَةٌ', en: 'Your smile in your brother’s face is charity.', src: 'Tirmidhi 1956' },
  { en: 'Whoever travels a path seeking knowledge, Allah makes easy for him a path to Paradise.', src: 'Muslim 2699' },
  { en: 'The most beloved deeds to Allah are the most consistent, even if small.', src: 'Bukhari 6464, Muslim 783' },
  { en: 'A Muslim is the one from whose tongue and hand people are safe.', src: 'Bukhari 10, Muslim 40' },
  { en: 'The strong believer is better and more beloved to Allah than the weak believer, while there is good in both.', src: 'Muslim 2664' },
  { en: 'Make things easy and do not make them difficult; give glad tidings and do not drive people away.', src: 'Bukhari 69, Muslim 1734' },
  { en: 'There are two blessings many people lose out on: health and free time.', src: 'Bukhari 6412' },
  { en: 'Whoever does not thank people has not thanked Allah.', src: 'Abu Dawud 4811, Tirmidhi 1954' },
];

export const X_DUAS = [
  { name: 'Before eating', ar: 'بِسْمِ اللَّهِ', tr: 'Bismillah', en: 'In the name of Allah.' },
  { name: 'After eating', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ', tr: 'Alhamdu lillahil-ladhi at‘amana wa saqana wa ja‘alana muslimin', en: 'Praise be to Allah who fed us, gave us drink and made us Muslims.' },
  { name: 'On waking', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', tr: 'Alhamdu lillahil-ladhi ahyana ba‘da ma amatana wa ilayhin-nushur', en: 'Praise be to Allah who gave us life after causing us to die, and to Him is the resurrection.' },
  { name: 'Before sleeping', ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', tr: 'Bismika Allahumma amutu wa ahya', en: 'In Your name, O Allah, I die and I live.' },
  { name: 'Leaving home', ar: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'Bismillahi tawakkaltu ‘alallahi wa la hawla wa la quwwata illa billah', en: 'In the name of Allah; I rely on Allah; there is no power or strength except with Allah.' },
  { name: 'Before an exam / difficult task', ar: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', tr: 'Rabbi ishrah li sadri wa yassir li amri', en: 'My Lord, expand my chest for me and ease my task for me. (20:25–26)' },
  { name: 'For anxiety and worry', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ', tr: 'Allahumma inni a‘udhu bika minal-hammi wal-hazan', en: 'O Allah, I seek refuge in You from worry and grief.' },
  { name: 'Good in both worlds', ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', tr: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar', en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire. (2:201)' },
  { name: 'For parents', ar: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', tr: 'Rabbi irhamhuma kama rabbayani saghira', en: 'My Lord, have mercy on them as they raised me when I was small. (17:24)' },
  { name: 'Relying on Allah', ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', tr: 'Hasbunallahu wa ni‘mal-wakil', en: 'Allah is sufficient for us, and He is the best disposer of affairs. (3:173)' },
];

export const X_ISLAMIC_TOPICS = [
  { t: 'Six articles of Iman', points: ['Belief in Allah.', 'Belief in the angels.', 'Belief in the revealed books.', 'Belief in the prophets and messengers.', 'Belief in the Last Day.', 'Belief in divine decree (qadr), good and bad.'] },
  { t: 'Five pillars of Islam', points: ['Shahadah — testimony of faith.', 'Salah — five daily prayers.', 'Zakah — obligatory charity for those who meet the threshold.', 'Sawm — fasting in Ramadan.', 'Hajj — pilgrimage once in life for those able.'] },
  { t: 'Etiquette of seeking knowledge', points: ['Sincere intention and gratitude.', 'Respect for teachers and books.', 'Consistency over intensity.', 'Ask questions politely; admit what you do not know.', 'Act on what you learn and share it with others.'] },
  { t: 'Rights of neighbours and community', points: ['Do not harm them by word or action.', 'Share food and help in need.', 'Greet and visit; respect privacy.', 'Keep shared spaces clean and quiet.'] },
];

export const X_VOCAB = [
  { w: 'ambiguous', m: 'having more than one possible meaning', ex: 'The question was ambiguous, so I asked the teacher to clarify.' },
  { w: 'benevolent', m: 'kind and generous', ex: 'A benevolent donor funded the library.' },
  { w: 'candid', m: 'honest and straightforward', ex: 'She gave a candid review of her own work.' },
  { w: 'diligent', m: 'careful and hard-working', ex: 'A diligent student revises a little every day.' },
  { w: 'eloquent', m: 'fluent and persuasive in speaking or writing', ex: 'His eloquent speech moved the audience.' },
  { w: 'frugal', m: 'careful with money; economical', ex: 'They lived a frugal life and saved for college.' },
  { w: 'gregarious', m: 'fond of company; sociable', ex: 'Her gregarious nature made her popular.' },
  { w: 'hypothesis', m: 'a proposed explanation to be tested', ex: 'The experiment tested our hypothesis about temperature.' },
  { w: 'impartial', m: 'fair; not favouring any side', ex: 'A judge must remain impartial.' },
  { w: 'lucid', m: 'clear and easy to understand', ex: 'The teacher gave a lucid explanation of the law.' },
  { w: 'meticulous', m: 'very careful about details', ex: 'He kept meticulous notes of every experiment.' },
  { w: 'obsolete', m: 'no longer used; out of date', ex: 'Floppy disks are obsolete.' },
  { w: 'pragmatic', m: 'practical rather than theoretical', ex: 'A pragmatic plan focuses on what can be done today.' },
  { w: 'resilient', m: 'able to recover quickly from difficulty', ex: 'Resilient students learn from failure.' },
  { w: 'scrutinise', m: 'examine closely', ex: 'Scrutinise the question before you start writing.' },
  { w: 'tenacious', m: 'persistent and determined', ex: 'Her tenacious effort paid off in the exam.' },
  { w: 'ubiquitous', m: 'found everywhere', ex: 'Smartphones have become ubiquitous.' },
  { w: 'vivid', m: 'producing strong, clear images in the mind', ex: 'He gave a vivid description of the valley.' },
  { w: 'wary', m: 'cautious about possible danger', ex: 'Be wary of messages that ask for your password.' },
  { w: 'zealous', m: 'full of energy and enthusiasm for a cause', ex: 'A zealous volunteer cleaned the park every week.' },
  { w: 'aloof', m: 'distant and not friendly', ex: 'He remained aloof from the argument.' },
  { w: 'coherent', m: 'logical and well organised', ex: 'Write a coherent paragraph with a clear topic sentence.' },
  { w: 'deter', m: 'discourage from acting', ex: 'High fines deter people from littering.' },
  { w: 'endeavour', m: 'an earnest attempt; to try hard', ex: 'We endeavour to finish the syllabus by March.' },
  { w: 'fluctuate', m: 'rise and fall irregularly', ex: 'Prices fluctuate during the year.' },
  { w: 'hostile', m: 'unfriendly; opposed', ex: 'The desert is a hostile environment.' },
  { w: 'inevitable', m: 'certain to happen; unavoidable', ex: 'Change is inevitable.' },
  { w: 'mitigate', m: 'make less severe', ex: 'Planting trees can mitigate flooding.' },
  { w: 'notorious', m: 'famous for something bad', ex: 'The road is notorious for accidents.' },
  { w: 'obscure', m: 'not well known or hard to understand', ex: 'An obscure rule caused confusion.' },
  { w: 'prudent', m: 'wise and careful about the future', ex: 'It is prudent to back up your files.' },
  { w: 'reluctant', m: 'unwilling; hesitant', ex: 'He was reluctant to speak in front of the class.' },
  { w: 'substantial', m: 'large in amount or importance', ex: 'She made substantial progress this term.' },
  { w: 'trivial', m: 'of little importance', ex: 'Do not waste time on trivial details.' },
  { w: 'verify', m: 'check that something is true', ex: 'Verify the source before sharing the news.' },
  { w: 'vulnerable', m: 'open to harm or attack', ex: 'Old software is vulnerable to attacks.' },
  { w: 'authentic', m: 'genuine; real', ex: 'Use an authentic source for your citation.' },
  { w: 'comprehensive', m: 'complete; including everything', ex: 'We need a comprehensive revision plan.' },
  { w: 'consecutive', m: 'following one after another', ex: 'She studied on five consecutive days.' },
];

export const X_URDU = [
  { u: 'روشنی', r: 'roshni', e: 'light' }, { u: 'پانی', r: 'paani', e: 'water' }, { u: 'ہوا', r: 'hawa', e: 'air / wind' },
  { u: 'آسمان', r: 'aasmaan', e: 'sky' }, { u: 'زمین', r: 'zameen', e: 'earth / land' }, { u: 'سورج', r: 'sooraj', e: 'sun' },
  { u: 'چاند', r: 'chaand', e: 'moon' }, { u: 'ستارہ', r: 'sitaara', e: 'star' }, { u: 'دریا', r: 'darya', e: 'river' },
  { u: 'پہاڑ', r: 'pahaar', e: 'mountain' }, { u: 'استاد', r: 'ustaad', e: 'teacher' }, { u: 'مدرسہ', r: 'madrasa', e: 'school' },
  { u: 'امتحان', r: 'imtihaan', e: 'exam' }, { u: 'کامیابی', r: 'kaamyaabi', e: 'success' }, { u: 'محنت', r: 'mehnat', e: 'hard work' },
  { u: 'علم', r: 'ilm', e: 'knowledge' }, { u: 'وقت', r: 'waqt', e: 'time' }, { u: 'دوست', r: 'dost', e: 'friend' },
  { u: 'امید', r: 'umeed', e: 'hope' }, { u: 'سچ', r: 'sach', e: 'truth' }, { u: 'صبر', r: 'sabr', e: 'patience' },
  { u: 'عزت', r: 'izzat', e: 'honour / respect' }, { u: 'آزادی', r: 'aazaadi', e: 'freedom' }, { u: 'وطن', r: 'watan', e: 'homeland' },
  { u: 'حوصلہ', r: 'hausla', e: 'courage' }, { u: 'خواب', r: 'khwaab', e: 'dream' }, { u: 'منزل', r: 'manzil', e: 'destination' },
  { u: 'سفر', r: 'safar', e: 'journey' }, { u: 'کتب خانہ', r: 'kutub-khaana', e: 'library' }, { u: 'مسکراہٹ', r: 'muskuraahat', e: 'smile' },
];
