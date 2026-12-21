// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · DAILY FACTS & QUOTES — content for the Home "Today" cards.
// The card for a given calendar day is picked deterministically from these
// arrays (see pickForDay), so it is the same all day and works fully offline.
// HOW TO ADD MORE: append an entry to FACTS or QUOTES. Keep quotes short and
// only add ones you can attribute with confidence.
// ═════════════════════════════════════════════════════════════════════════════

import { X2_FACTS, X2_QUOTES } from '../expansions/expansion2';
import { X5_FACTS, X5_QUOTES } from '../expansions/contentPack5';
export type FactTopic = 'Science' | 'Space' | 'Math' | 'Computing' | 'History' | 'Body & Mind' | 'Nature';
export type QuoteTheme = 'Learning' | 'Effort' | 'Wisdom' | 'Courage' | 'Focus';

export interface Fact { id: string; topic: FactTopic; text: string }
export interface Quote { id: string; theme: QuoteTheme; text: string; by: string }

export const FACTS: Fact[] = [
  // ── Science ──
  { id: 'f-sci-1', topic: 'Science', text: 'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth, so you always see the Sun as it was a few minutes ago.' },
  { id: 'f-sci-2', topic: 'Science', text: 'Water is one of the few substances that expands when it freezes, which is why ice floats and lakes freeze from the top down.' },
  { id: 'f-sci-3', topic: 'Science', text: 'Sound cannot travel through a vacuum. It needs a medium such as air, water or metal to carry its vibrations.' },
  { id: 'f-sci-4', topic: 'Science', text: 'A single bolt of lightning heats the air around it to roughly five times the temperature of the Sun’s surface.' },
  { id: 'f-sci-5', topic: 'Science', text: 'Diamond and graphite are both pure carbon. Only the arrangement of the atoms is different.' },
  { id: 'f-sci-6', topic: 'Science', text: 'Absolute zero, 0 K or −273.15 °C, is the lowest temperature possible. Nothing can be cooled below it.' },
  { id: 'f-sci-7', topic: 'Science', text: 'Newton’s first law means a moving object keeps going at constant velocity unless a force acts on it. Friction is why things on Earth slow down.' },
  { id: 'f-sci-8', topic: 'Science', text: 'The pH scale is logarithmic: a solution with pH 3 is ten times more acidic than one with pH 4.' },
  { id: 'f-sci-9', topic: 'Science', text: 'Electric current is the flow of charge, and in metal wires the charge carriers are electrons, which drift quite slowly, often less than a millimetre per second.' },
  { id: 'f-sci-10', topic: 'Science', text: 'Mercury and bromine are the only two elements that are liquid at normal room temperature and pressure.' },
  // ── Space ──
  { id: 'f-spa-1', topic: 'Space', text: 'A day on Venus is longer than its year. It spins so slowly that one rotation takes longer than one trip around the Sun.' },
  { id: 'f-spa-2', topic: 'Space', text: 'The Moon is drifting away from Earth by about 3.8 centimetres every year.' },
  { id: 'f-spa-3', topic: 'Space', text: 'Jupiter is so massive that it holds more than twice the mass of all the other planets in the Solar System combined.' },
  { id: 'f-spa-4', topic: 'Space', text: 'Neutron stars are so dense that a teaspoon of their material would weigh billions of tonnes on Earth.' },
  { id: 'f-spa-5', topic: 'Space', text: 'The Milky Way is estimated to contain hundreds of billions of stars, and it is only one of billions of galaxies.' },
  { id: 'f-spa-6', topic: 'Space', text: 'Because there is no wind or water on the Moon, astronaut footprints there can last for millions of years.' },
  { id: 'f-spa-7', topic: 'Space', text: 'Saturn is less dense than water. In theory, it would float in a big enough bathtub.' },
  { id: 'f-spa-8', topic: 'Space', text: 'The seasons on Earth come from its 23.5° axial tilt, not from its distance to the Sun.' },
  // ── Math ──
  { id: 'f-mat-1', topic: 'Math', text: 'Zero was developed as a number in its own right in India, and the Indian mathematician Brahmagupta wrote down rules for arithmetic with zero around 628 CE.' },
  { id: 'f-mat-2', topic: 'Math', text: 'The digits of π never end and never repeat in a pattern. Nobody has found a repeating cycle, because π is irrational.' },
  { id: 'f-mat-3', topic: 'Math', text: 'The word “algebra” comes from al-jabr, a term used by the Persian scholar Al-Khwarizmi in his 9th-century book on solving equations.' },
  { id: 'f-mat-4', topic: 'Math', text: 'Any number is divisible by 9 if and only if the sum of its digits is divisible by 9. For example, 729 → 7+2+9 = 18.' },
  { id: 'f-mat-5', topic: 'Math', text: '2 is the only even prime number. Every other even number is divisible by 2, so it cannot be prime.' },
  { id: 'f-mat-6', topic: 'Math', text: 'In a group of just 23 people, the chance that two share a birthday is already above 50%. This is called the birthday paradox.' },
  { id: 'f-mat-7', topic: 'Math', text: 'The Fibonacci sequence (1, 1, 2, 3, 5, 8…) shows up in the spiral arrangement of seeds in sunflowers and the scales of pinecones.' },
  { id: 'f-mat-8', topic: 'Math', text: 'The sum of the interior angles of any triangle on a flat surface is always exactly 180°.' },
  // ── Computing ──
  { id: 'f-com-1', topic: 'Computing', text: 'Computers use binary because electronic circuits can reliably tell two states apart: on and off, or 1 and 0.' },
  { id: 'f-com-2', topic: 'Computing', text: 'Ada Lovelace published what is often described as the first algorithm intended for a machine, for Charles Babbage’s Analytical Engine, in 1843.' },
  { id: 'f-com-3', topic: 'Computing', text: 'The term “bug” was in use in engineering long before computers, but a moth found in a Harvard Mark II relay in 1947 became a famous example of a real one.' },
  { id: 'f-com-4', topic: 'Computing', text: 'One byte is 8 bits and can hold 256 different values, from 0 to 255.' },
  { id: 'f-com-5', topic: 'Computing', text: 'A strong password is mostly about length. Adding characters makes the number of possible guesses grow exponentially.' },
  { id: 'f-com-6', topic: 'Computing', text: 'HTTPS encrypts the data between your browser and a website, so someone on the same Wi-Fi network cannot simply read what you send.' },
  { id: 'f-com-7', topic: 'Computing', text: 'The first widely used computer mouse prototype, built in the 1960s, was made of wood.' },
  { id: 'f-com-8', topic: 'Computing', text: 'An IPv4 address has 32 bits, giving about 4.3 billion possible addresses. IPv6 uses 128 bits to avoid running out.' },
  // ── History ──
  { id: 'f-his-1', topic: 'History', text: 'The House of Wisdom in Baghdad was a major centre of translation and research during the Abbasid era, where scholars worked on mathematics, astronomy and medicine.' },
  { id: 'f-his-2', topic: 'History', text: 'Ibn al-Haytham (Alhazen) wrote the Book of Optics around 1011–1021 and stressed testing ideas with experiments, a key step toward the modern scientific method.' },
  { id: 'f-his-3', topic: 'History', text: 'The Indus Valley Civilisation, including Mohenjo-daro and Harappa in present-day Pakistan, had planned cities with drainage systems over 4,000 years ago.' },
  { id: 'f-his-4', topic: 'History', text: 'The printing press with movable type, developed by Johannes Gutenberg around 1440, made books far cheaper and spread knowledge faster.' },
  { id: 'f-his-5', topic: 'History', text: 'Pakistan came into being on 14 August 1947, and Muhammad Ali Jinnah became its first Governor-General.' },
  { id: 'f-his-6', topic: 'History', text: 'The University of al-Qarawiyyin in Fez, founded in 859 CE by Fatima al-Fihri, is often cited as the oldest continuously operating degree-granting university.' },
  { id: 'f-his-7', topic: 'History', text: 'Ancient Egyptians used a 365-day calendar, one of the earliest known solar calendars, which inspired later calendar reforms.' },
  // ── Body & Mind ──
  { id: 'f-bod-1', topic: 'Body & Mind', text: 'Your brain uses roughly 20% of your body’s energy even though it is only about 2% of your body weight.' },
  { id: 'f-bod-2', topic: 'Body & Mind', text: 'Sleep helps lock in memories. Studying and then sleeping well usually beats staying up all night cramming.' },
  { id: 'f-bod-3', topic: 'Body & Mind', text: 'Testing yourself, called retrieval practice, strengthens memory more than simply re-reading notes.' },
  { id: 'f-bod-4', topic: 'Body & Mind', text: 'Spacing your revision over several days leads to better long-term recall than one long session. This is the spacing effect.' },
  { id: 'f-bod-5', topic: 'Body & Mind', text: 'Even mild dehydration can make it harder to concentrate, so drinking water while studying is not a small thing.' },
  { id: 'f-bod-6', topic: 'Body & Mind', text: 'The human body has 206 bones in adulthood, but babies are born with around 300 that gradually fuse.' },
  { id: 'f-bod-7', topic: 'Body & Mind', text: 'The 20-20-20 rule for tired eyes: every 20 minutes, look at something 20 feet (about 6 metres) away for 20 seconds.' },
  { id: 'f-bod-8', topic: 'Body & Mind', text: 'Short walks can boost mood and creative thinking, which makes them a good break between study blocks.' },
  // ── Nature ──
  { id: 'f-nat-1', topic: 'Nature', text: 'Trees communicate and share resources through underground networks of fungi, sometimes called the “wood wide web”.' },
  { id: 'f-nat-2', topic: 'Nature', text: 'Octopuses have three hearts and blue blood, which is rich in copper-based haemocyanin.' },
  { id: 'f-nat-3', topic: 'Nature', text: 'Honey stored in sealed containers can stay edible for a very long time. Jars of honey were found in ancient Egyptian tombs.' },
  { id: 'f-nat-4', topic: 'Nature', text: 'The ocean produces a large share of the oxygen we breathe, much of it from microscopic plankton.' },
  { id: 'f-nat-5', topic: 'Nature', text: 'K2, in the Karakoram range of Pakistan, is the second-highest mountain on Earth at about 8,611 metres.' },
  { id: 'f-nat-6', topic: 'Nature', text: 'A group of crows is called a murder, and crows are known to recognise individual human faces.' },
  { id: 'f-nat-7', topic: 'Nature', text: 'Bamboo is a grass, and some species can grow almost a metre in a single day.' },
  { id: 'f-nat-8', topic: 'Nature', text: 'The Dead Sea is so salty that people float easily in it, because the dense water pushes up harder than ordinary water does.' },
  // ── More facts ──
  { id: 'f-sci-11', topic: 'Science', text: 'Humans share about 99.9% of their DNA with every other human. The tiny remaining difference accounts for all our genetic variety.' },
  { id: 'f-sci-12', topic: 'Science', text: 'Glass is made mostly from sand (silicon dioxide) heated until it melts, then cooled before it can arrange into crystals.' },
  { id: 'f-spa-9', topic: 'Space', text: 'A year on Mercury lasts only about 88 Earth days, the shortest of any planet in the Solar System.' },
  { id: 'f-spa-10', topic: 'Space', text: 'Olympus Mons on Mars is the tallest known volcano in the Solar System, about two and a half times the height of Mount Everest.' },
  { id: 'f-mat-9', topic: 'Math', text: 'A googol is 1 followed by 100 zeros. The search company Google took its name from a misspelling of it.' },
  { id: 'f-mat-10', topic: 'Math', text: 'The number 1 is neither prime nor composite. A prime has exactly two distinct factors, and 1 has only one.' },
  { id: 'f-com-9', topic: 'Computing', text: 'Two-factor authentication blocks most account takeovers, because a stolen password alone is no longer enough to log in.' },
  { id: 'f-com-10', topic: 'Computing', text: 'Unicode gives every character in nearly every writing system, including Urdu, Arabic and emoji, its own number, so text works across devices.' },
  { id: 'f-his-8', topic: 'History', text: 'Al-Biruni, working around 1000 CE, estimated the radius of the Earth with a method using the height of a mountain and the angle of the horizon.' },
  { id: 'f-his-9', topic: 'History', text: 'Moenjodaro’s name is commonly translated as “Mound of the Dead”, and the city’s ruins are a UNESCO World Heritage Site in Sindh.' },
  { id: 'f-bod-9', topic: 'Body & Mind', text: 'Taking a short break every 25 to 50 minutes of study helps attention. This is the idea behind the Pomodoro technique.' },
  { id: 'f-bod-10', topic: 'Body & Mind', text: 'Explaining a topic aloud in simple words, the Feynman technique, quickly shows which parts you do not really understand yet.' },
  { id: 'f-nat-9', topic: 'Nature', text: 'Sharks have been around for more than 400 million years, which is older than trees.' },
  { id: 'f-nat-10', topic: 'Nature', text: 'A rainbow is a full circle of light. From the ground you normally see only the arc above the horizon.' },
  { id: 'f-nat-11', topic: 'Nature', text: 'The Karakoram range in Pakistan holds some of the largest glaciers outside the polar regions.' },
  { id: 'f-nat-12', topic: 'Nature', text: 'Camels store fat, not water, in their humps, and they can drink well over 100 litres in a few minutes.' },
  // ── Even more facts ──
  { id: 'f-sci-13', topic: 'Science', text: 'Sound travels roughly four times faster in water than in air, at about 1,480 metres per second versus about 343.' },
  { id: 'f-sci-14', topic: 'Science', text: 'Honey, salt and sugar slow spoilage because they draw water out of microbes, a process called osmosis.' },
  { id: 'f-spa-11', topic: 'Space', text: 'Light takes about 1.3 seconds to travel from the Moon to Earth.' },
  { id: 'f-spa-12', topic: 'Space', text: 'The International Space Station orbits Earth about every 90 minutes, so its crew sees around 16 sunrises a day.' },
  { id: 'f-mat-11', topic: 'Math', text: 'A prime number has exactly two factors, 1 and itself. The primes begin 2, 3, 5, 7, 11, 13…' },
  { id: 'f-mat-12', topic: 'Math', text: 'Multiplying any number by 9 gives a result whose digits add up to a multiple of 9 (for example 9 × 7 = 63, and 6 + 3 = 9).' },
  { id: 'f-com-11', topic: 'Computing', text: 'Phishing messages usually create urgency. Pausing to check the sender’s real address is one of the best simple defences.' },
  { id: 'f-com-12', topic: 'Computing', text: 'Hexadecimal (base 16) is popular in computing because one hex digit maps exactly onto four binary bits.' },
  { id: 'f-his-10', topic: 'History', text: 'The Lahore Resolution, passed in March 1940, is commemorated each year on 23 March as Pakistan Day.' },
  { id: 'f-his-11', topic: 'History', text: 'Algorithms are named after Al-Khwarizmi, whose Latinised name, Algoritmi, became the root of the word.' },
  { id: 'f-bod-11', topic: 'Body & Mind', text: 'Writing by hand can help some people remember ideas better than typing, partly because it forces you to summarise.' },
  { id: 'f-bod-12', topic: 'Body & Mind', text: 'Most teenagers need around 8 to 10 hours of sleep a night, according to common health guidance.' },
  { id: 'f-nat-13', topic: 'Nature', text: 'Lightning is followed by thunder because it heats the air so fast that it expands explosively. You can estimate distance by counting seconds: about 3 seconds per kilometre.' },
  { id: 'f-nat-14', topic: 'Nature', text: 'Butterflies taste with their feet, using sensors that help them find the right plants to lay eggs on.' },
  { id: 'f-sci-x1', topic: 'Science', text: 'Water is densest at about 4 degrees Celsius, which is why ice floats and lakes freeze from the top down.' },
  { id: 'f-sci-x2', topic: 'Science', text: 'Sound travels roughly 4 times faster in water than in air.' },
  { id: 'f-spa-x1', topic: 'Space', text: 'A day on Venus is longer than its year: it spins very slowly but circles the Sun in about 225 Earth days.' },
  { id: 'f-spa-x2', topic: 'Space', text: 'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.' },
  { id: 'f-mat-x1', topic: 'Math', text: 'Zero was developed as a number in India, and Brahmagupta wrote rules for using it in the 7th century.' },
  { id: 'f-mat-x2', topic: 'Math', text: 'The sum of the angles in any triangle drawn on a flat surface is always 180 degrees.' },
  { id: 'f-com-x1', topic: 'Computing', text: 'The first computer "bug" story involved a real moth found in a Harvard Mark II relay in 1947.' },
  { id: 'f-com-x2', topic: 'Computing', text: 'Binary, the base-2 system computers use, was described in modern form by Gottfried Leibniz in 1703.' },
  { id: 'f-his-x1', topic: 'History', text: 'Al-Khwarizmi\'s 9th-century book on calculation gave us the word "algebra", and his name gave us "algorithm".' },
  { id: 'f-his-x2', topic: 'History', text: 'The University of al-Qarawiyyin in Fez, founded in 859, is often cited as one of the oldest continuously operating universities.' },
  { id: 'f-bod-x1', topic: 'Body & Mind', text: 'Short breaks every 25 to 50 minutes of study can help many people stay focused for longer.' },
  { id: 'f-bod-x2', topic: 'Body & Mind', text: 'Your brain uses about 20 percent of your body\'s energy while being only about 2 percent of its weight.' },
  { id: 'f-nat-x1', topic: 'Nature', text: 'Octopuses have three hearts and blue blood.' },
  { id: 'f-nat-x2', topic: 'Nature', text: 'Bamboo is a grass, and some species can grow almost a metre in a single day.' },
];

export const QUOTES: Quote[] = [
  // ── Learning ──
  { id: 'q-lea-1', theme: 'Learning', text: 'An investment in knowledge pays the best interest.', by: 'Benjamin Franklin' },
  { id: 'q-lea-2', theme: 'Learning', text: 'Education is the most powerful weapon which you can use to change the world.', by: 'Nelson Mandela' },
  { id: 'q-lea-3', theme: 'Learning', text: 'The more that you read, the more things you will know.', by: 'Dr. Seuss' },
  { id: 'q-lea-4', theme: 'Learning', text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', by: 'attributed to Mahatma Gandhi' },
  { id: 'q-lea-5', theme: 'Learning', text: 'The beautiful thing about learning is that no one can take it away from you.', by: 'B. B. King' },
  { id: 'q-lea-6', theme: 'Learning', text: 'Tell me and I forget. Teach me and I remember. Involve me and I learn.', by: 'attributed to Benjamin Franklin' },
  { id: 'q-lea-7', theme: 'Learning', text: 'Seek knowledge from the cradle to the grave.', by: 'a saying commonly attributed to the Prophet Muhammad ﷺ (authenticity is debated)' },
  { id: 'q-lea-8', theme: 'Learning', text: 'The important thing is not to stop questioning.', by: 'Albert Einstein' },
  // ── Effort ──
  { id: 'q-eff-1', theme: 'Effort', text: 'It always seems impossible until it’s done.', by: 'Nelson Mandela' },
  { id: 'q-eff-2', theme: 'Effort', text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { id: 'q-eff-3', theme: 'Effort', text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', by: 'Thomas Edison' },
  { id: 'q-eff-4', theme: 'Effort', text: 'We are what we repeatedly do. Excellence, then, is not an act but a habit.', by: 'Will Durant, summarising Aristotle' },
  { id: 'q-eff-5', theme: 'Effort', text: 'A journey of a thousand miles begins with a single step.', by: 'Lao Tzu' },
  { id: 'q-eff-6', theme: 'Effort', text: 'The harder I work, the luckier I get.', by: 'often attributed to Samuel Goldwyn' },
  { id: 'q-eff-7', theme: 'Effort', text: 'Do what you can, with what you have, where you are.', by: 'Theodore Roosevelt (quoting Squire Bill Widener)' },
  { id: 'q-eff-8', theme: 'Effort', text: 'Perseverance is not a long race; it is many short races one after the other.', by: 'Walter Elliot' },
  // ── Wisdom ──
  { id: 'q-wis-1', theme: 'Wisdom', text: 'The only true wisdom is in knowing you know nothing.', by: 'attributed to Socrates' },
  { id: 'q-wis-2', theme: 'Wisdom', text: 'Knowing yourself is the beginning of all wisdom.', by: 'attributed to Aristotle' },
  { id: 'q-wis-3', theme: 'Wisdom', text: 'The measure of intelligence is the ability to change.', by: 'attributed to Albert Einstein' },
  { id: 'q-wis-4', theme: 'Wisdom', text: 'Not everything that can be counted counts, and not everything that counts can be counted.', by: 'William Bruce Cameron' },
  { id: 'q-wis-5', theme: 'Wisdom', text: 'Be yourself; everyone else is already taken.', by: 'often attributed to Oscar Wilde' },
  { id: 'q-wis-6', theme: 'Wisdom', text: 'Speak the truth, even if it is bitter.', by: 'a saying attributed to the Prophet Muhammad ﷺ' },
  { id: 'q-wis-7', theme: 'Wisdom', text: 'The wise man learns from everything and everyone.', by: 'attributed to Socrates' },
  { id: 'q-wis-8', theme: 'Wisdom', text: 'He who has a why to live can bear almost any how.', by: 'Friedrich Nietzsche' },
  // ── Courage ──
  { id: 'q-cou-1', theme: 'Courage', text: 'Courage is not the absence of fear, but the triumph over it.', by: 'Nelson Mandela' },
  { id: 'q-cou-2', theme: 'Courage', text: 'You gain strength, courage and confidence by every experience in which you really stop to look fear in the face.', by: 'Eleanor Roosevelt' },
  { id: 'q-cou-3', theme: 'Courage', text: 'Our greatest glory is not in never falling, but in rising every time we fall.', by: 'often attributed to Confucius, or to Oliver Goldsmith' },
  { id: 'q-cou-4', theme: 'Courage', text: 'Do the thing you fear, and the death of fear is certain.', by: 'often attributed to Ralph Waldo Emerson' },
  { id: 'q-cou-5', theme: 'Courage', text: 'The man who moves a mountain begins by carrying away small stones.', by: 'attributed to Confucius' },
  { id: 'q-cou-6', theme: 'Courage', text: 'Fall seven times, stand up eight.', by: 'Japanese proverb' },
  { id: 'q-cou-7', theme: 'Courage', text: 'You miss 100% of the shots you don’t take.', by: 'Wayne Gretzky' },
  { id: 'q-cou-8', theme: 'Courage', text: 'Dream big, work hard, and have the courage to begin.', by: 'popular saying (author unknown)' },
  // ── Focus ──
  { id: 'q-foc-1', theme: 'Focus', text: 'The key is not to prioritise what’s on your schedule, but to schedule your priorities.', by: 'Stephen Covey' },
  { id: 'q-foc-2', theme: 'Focus', text: 'It is not that we have a short time to live, but that we waste a lot of it.', by: 'Seneca' },
  { id: 'q-foc-3', theme: 'Focus', text: 'Concentrate all your thoughts upon the work in hand. The Sun’s rays do not burn until brought to a focus.', by: 'attributed to Alexander Graham Bell' },
  { id: 'q-foc-4', theme: 'Focus', text: 'Well begun is half done.', by: 'Aristotle (Politics), as commonly quoted' },
  { id: 'q-foc-5', theme: 'Focus', text: 'Lost time is never found again.', by: 'Benjamin Franklin (Poor Richard’s Almanack)' },
  { id: 'q-foc-6', theme: 'Focus', text: 'The secret of getting ahead is getting started.', by: 'often attributed to Mark Twain' },
  { id: 'q-foc-7', theme: 'Focus', text: 'Do the difficult things while they are easy and do the great things while they are small.', by: 'Lao Tzu' },
  { id: 'q-foc-8', theme: 'Focus', text: 'Starve your distractions, feed your focus.', by: 'popular saying (author unknown)' },
  // ── More quotes ──
  { id: 'q-lea-9', theme: 'Learning', text: 'I am still learning.', by: 'attributed to Michelangelo, at age 87' },
  { id: 'q-lea-10', theme: 'Learning', text: 'Education is not the filling of a pail, but the lighting of a fire.', by: 'often attributed to W. B. Yeats (a paraphrase of Plutarch)' },
  { id: 'q-eff-9', theme: 'Effort', text: 'I have not failed. I’ve just found 10,000 ways that won’t work.', by: 'attributed to Thomas Edison' },
  { id: 'q-eff-10', theme: 'Effort', text: 'Little by little, one travels far.', by: 'J. R. R. Tolkien' },
  { id: 'q-wis-9', theme: 'Wisdom', text: 'The only thing necessary for the triumph of evil is for good men to do nothing.', by: 'commonly attributed to Edmund Burke' },
  { id: 'q-wis-10', theme: 'Wisdom', text: 'Judge a man by his questions rather than by his answers.', by: 'attributed to Voltaire' },
  { id: 'q-cou-9', theme: 'Courage', text: 'Everything you’ve ever wanted is on the other side of fear.', by: 'often attributed to George Addair' },
  { id: 'q-cou-10', theme: 'Courage', text: 'Do not wait to strike till the iron is hot; but make it hot by striking.', by: 'William Butler Yeats' },
  { id: 'q-foc-9', theme: 'Focus', text: 'Action is the foundational key to all success.', by: 'attributed to Pablo Picasso' },
  { id: 'q-foc-10', theme: 'Focus', text: 'What we think, we become.', by: 'attributed to the Buddha' },
  // ── Even more quotes ──
  { id: 'q-lea-11', theme: 'Learning', text: 'Anyone who stops learning is old, whether at twenty or eighty.', by: 'attributed to Henry Ford' },
  { id: 'q-eff-11', theme: 'Effort', text: 'Quality is not an act, it is a habit.', by: 'often attributed to Aristotle (really Will Durant)' },
  { id: 'q-wis-11', theme: 'Wisdom', text: 'Knowledge speaks, but wisdom listens.', by: 'often attributed to Jimi Hendrix' },
  { id: 'q-cou-11', theme: 'Courage', text: 'Courage is being scared to death but saddling up anyway.', by: 'attributed to John Wayne' },
  { id: 'q-foc-11', theme: 'Focus', text: 'The way to get started is to quit talking and begin doing.', by: 'attributed to Walt Disney' },
  { id: 'q-foc-12', theme: 'Focus', text: 'You can do anything, but not everything.', by: 'David Allen' },
  { id: 'q-eff-12', theme: 'Effort', text: 'Hard work beats talent when talent doesn’t work hard.', by: 'often attributed to Tim Notke' },
  { id: 'q-lea-12', theme: 'Learning', text: 'Education is what remains after one has forgotten what one has learned in school.', by: 'attributed to Albert Einstein' },
  { id: 'q-lea-x1', theme: 'Learning', text: 'An investment in knowledge pays the best interest.', by: 'attributed to Benjamin Franklin' },
  { id: 'q-lea-x2', theme: 'Learning', text: 'Seek knowledge from the cradle to the grave.', by: 'attributed to the Prophet Muhammad (peace be upon him)' },
  { id: 'q-eff-x1', theme: 'Effort', text: 'It always seems impossible until it is done.', by: 'attributed to Nelson Mandela' },
  { id: 'q-eff-x2', theme: 'Effort', text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { id: 'q-wis-x1', theme: 'Wisdom', text: 'The only true wisdom is in knowing you know nothing.', by: 'attributed to Socrates' },
  { id: 'q-wis-x2', theme: 'Wisdom', text: 'Knowing yourself is the beginning of all wisdom.', by: 'attributed to Aristotle' },
  { id: 'q-cou-x1', theme: 'Courage', text: 'Courage is not the absence of fear, but the triumph over it.', by: 'attributed to Nelson Mandela' },
  { id: 'q-cou-x2', theme: 'Courage', text: 'Do the thing you fear, and the death of fear is certain.', by: 'attributed to Ralph Waldo Emerson' },
  { id: 'q-foc-x1', theme: 'Focus', text: 'Concentrate all your thoughts upon the work at hand.', by: 'attributed to Alexander Graham Bell' },
  { id: 'q-foc-x2', theme: 'Focus', text: 'What you do every day matters more than what you do once in a while.', by: 'Gretchen Rubin' },
];

const normInspire = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const inspireKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 32);
{
  const seenF = new Set<string>();
  const seenPrefix = new Set<string>();
  const uniqueFacts = FACTS.filter(f => {
    const k = normInspire(f.text);
    const pk = inspireKey(f.text);
    if (seenF.has(k) || seenPrefix.has(pk)) return false;
    seenF.add(k);
    seenPrefix.add(pk);
    return true;
  });
  FACTS.length = 0;
  FACTS.push(...uniqueFacts);
  for (const f of [...X2_FACTS, ...X5_FACTS]) {
    const k = normInspire(f.text);
    const pk = inspireKey(f.text);
    if (!FACTS.some(y => y.id === f.id) && !seenF.has(k) && !seenPrefix.has(pk)) { seenF.add(k); seenPrefix.add(pk); FACTS.push(f); }
  }
}
// Deduplicate internal quote repeats and append expansion packs cleanly.
{
  const seenQ = new Set<string>();
  const seenQPrefix = new Set<string>();
  const uniqueQuotes = QUOTES.filter(q => {
    const k = normInspire(q.text);
    const pk = inspireKey(q.text).slice(0, 28);
    if (seenQ.has(k) || seenQPrefix.has(pk)) return false;
    seenQ.add(k);
    seenQPrefix.add(pk);
    return true;
  });
  QUOTES.length = 0;
  QUOTES.push(...uniqueQuotes);
  for (const q of [...X2_QUOTES, ...X5_QUOTES]) {
    const k = normInspire(q.text);
    const pk = inspireKey(q.text).slice(0, 28);
    if (!QUOTES.some(y => y.id === q.id) && !seenQ.has(k) && !seenQPrefix.has(pk)) { seenQ.add(k); seenQPrefix.add(pk); QUOTES.push(q); }
  }
}

/** Day-of-epoch counter in LOCAL time, so the pick flips at local midnight. */
export function dayNumber(d = new Date()): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/**
 * Pick one item for a day. Items cycle in a fixed order, so nothing repeats
 * until the whole bank has been shown. `offset` lets the person page forward.
 * `salt` keeps the fact and the quote from stepping in lock-step.
 */
export function pickForDay<T>(items: T[], day: number, offset = 0, salt = 0): T {
  const n = items.length;
  return items[(((day + salt + offset) % n) + n) % n];
}

/** Shared storage key for saved fact/quote ids. */
export const SAVED_KEY = 'nova_inspire_saved';

/** A quote's author is "clean" when `by` is just a name (usable in a guess-the-author quiz). */
export const cleanAuthor = (q: Quote): string | null =>
  /^(attributed|often|commonly|popular|a saying|Japanese|[^,(]*\()/i.test(q.by) || q.by.includes(',') ? null : q.by;

/** Days (YYYY-MM-DD) on which the Home facts & quotes were viewed. */
export const INSPIRE_DAYS_KEY = 'nova_inspire_days';

import { X6_FACTS, X6_QUOTES } from '../expansions/expansionAllSections';
import { X7_FACTS, X7_QUOTES } from '../expansions/expansionAllSections2';
import { X8_FACTS, X8_QUOTES } from '../expansions/expansionAllSections3';
import { X9_FACTS, X9_QUOTES } from '../expansions/expansionAllSections4';
import { X10_FACTS, X10_QUOTES } from '../expansions/expansionAllSections5';
import { X11_FACTS, X11_QUOTES } from '../expansions/expansionAllSections6';
import { X12_FACTS, X12_QUOTES } from '../expansions/expansionAllSections7';
import { X13_FACTS, X13_QUOTES } from '../expansions/expansionAllSections8';
import { X14_FACTS, X14_QUOTES } from '../expansions/expansionAllSections9';
import { X15_FACTS, X15_QUOTES } from '../expansions/expansionAllSections10';
import { X16_FACTS, X16_QUOTES } from '../expansions/expansionV1151RichData';
import { X18_FACTS, X18_QUOTES } from '../expansions/expansionV1153RichData';
import { X19_FACTS, X19_QUOTES } from '../expansions/expansionV1154Nexus';
import { X20_FACTS, X20_QUOTES } from '../expansions/expansionV1160Atlas';
import { X21_FACTS, X21_QUOTES } from '../expansions/expansionV1161StudyPack';
for (const f of [...X6_FACTS, ...X7_FACTS, ...X8_FACTS, ...X9_FACTS, ...X10_FACTS, ...X11_FACTS, ...X12_FACTS, ...X13_FACTS, ...X14_FACTS, ...X15_FACTS, ...X16_FACTS, ...X18_FACTS, ...X19_FACTS, ...X20_FACTS, ...X21_FACTS]) {
  const k = normInspire(f.text);
  const pk = inspireKey(f.text);
  if (!FACTS.some(y => y.id === f.id || normInspire(y.text) === k || inspireKey(y.text) === pk)) FACTS.push(f);
}
for (const q of [...X6_QUOTES, ...X7_QUOTES, ...X8_QUOTES, ...X9_QUOTES, ...X10_QUOTES, ...X11_QUOTES, ...X12_QUOTES, ...X13_QUOTES, ...X14_QUOTES, ...X15_QUOTES, ...X16_QUOTES, ...X18_QUOTES, ...X19_QUOTES, ...X20_QUOTES, ...X21_QUOTES]) {
  const k = normInspire(q.text);
  const pk = inspireKey(q.text).slice(0, 28);
  if (!QUOTES.some(y => y.id === q.id || normInspire(y.text) === k || inspireKey(y.text).slice(0, 28) === pk)) QUOTES.push(q);
}

/** Consecutive-day count ending today (or yesterday, so the streak survives until midnight passes). */
export function inspireStreak(days: string[], todayKey: string): number {
  const set = new Set(days);
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const cur = new Date(todayKey + 'T00:00:00');
  if (!set.has(todayKey)) cur.setDate(cur.getDate() - 1);
  let n = 0;
  while (set.has(key(cur))) { n++; cur.setDate(cur.getDate() - 1); }
  return n;
}
