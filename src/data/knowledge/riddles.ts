// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · BRAIN TEASERS — riddles and logic puzzles for the Brain Teasers
// section. Every answer is unambiguous; `hint` nudges without giving it away.
// HOW TO ADD MORE: append an entry with a unique id (progress is stored by id).
// ═════════════════════════════════════════════════════════════════════════════

import { X2_RIDDLES } from '../expansions/expansion2';
import { X5_RIDDLES } from '../expansions/contentPack5';
export type RiddleKind = 'Word' | 'Math & Logic' | 'Computer Science';

export interface Riddle { id: string; kind: RiddleKind; q: string; a: string; hint: string; why?: string }

export const RIDDLE_KINDS: RiddleKind[] = ['Word', 'Math & Logic', 'Computer Science'];

export const RIDDLES: Riddle[] = [
  // ── Word riddles ──
  { id: 'r-w1', kind: 'Word', q: 'What has keys but cannot open a single lock?', a: 'A keyboard (or a piano)', hint: 'You are probably touching one right now.' },
  { id: 'r-w2', kind: 'Word', q: 'What gets wetter the more it dries?', a: 'A towel', hint: 'Think about what happens after a shower.' },
  { id: 'r-w3', kind: 'Word', q: 'I speak without a mouth and hear without ears. I have no body, but I come alive with sound. What am I?', a: 'An echo', hint: 'Shout in a canyon.' },
  { id: 'r-w4', kind: 'Word', q: 'What has hands but cannot clap?', a: 'A clock', hint: 'It tells you something all day.' },
  { id: 'r-w5', kind: 'Word', q: 'What can travel around the world while staying in one corner?', a: 'A stamp', hint: 'It rides on letters.' },
  { id: 'r-w6', kind: 'Word', q: 'The more of me you take, the more you leave behind. What am I?', a: 'Footsteps', hint: 'Walk on sand.' },
  { id: 'r-w7', kind: 'Word', q: 'What has a neck but no head?', a: 'A bottle', hint: 'Water often comes in one.' },
  { id: 'r-w8', kind: 'Word', q: 'What comes once in a minute, twice in a moment, but never in a thousand years?', a: 'The letter M', hint: 'Look at the spelling of each word.' },
  { id: 'r-w9', kind: 'Word', q: 'What has many teeth but cannot bite?', a: 'A comb', hint: 'You use it on your hair.' },
  { id: 'r-w10', kind: 'Word', q: 'What can you break without ever touching it?', a: 'A promise', hint: 'It is not made of anything you can hold.' },
  { id: 'r-w11', kind: 'Word', q: 'What goes up when the rain comes down?', a: 'An umbrella', hint: 'It keeps you dry.' },
  { id: 'r-w12', kind: 'Word', q: 'What is full of holes but still holds water?', a: 'A sponge', hint: 'You find it in the kitchen or bathroom.' },
  { id: 'r-w13', kind: 'Word', q: 'What has a head and a tail but no body?', a: 'A coin', hint: 'Flip it to decide.' },
  { id: 'r-w14', kind: 'Word', q: 'What starts with T, ends with T, and is full of T?', a: 'A teapot', hint: 'Think of the letter and the drink.' },
  { id: 'r-w15', kind: 'Word', q: 'I have cities but no houses, mountains but no trees, and water but no fish. What am I?', a: 'A map', hint: 'You can fold it.' },
  // ── Math & logic ──
  { id: 'r-m1', kind: 'Math & Logic', q: 'A farmer has 17 sheep. All but 9 run away. How many are left?', a: '9', hint: 'Read “all but 9” slowly.', why: '“All but 9” means 9 stayed.' },
  { id: 'r-m2', kind: 'Math & Logic', q: 'What comes next? 2, 4, 8, 16, ?', a: '32', hint: 'Each number is the previous one times something.', why: 'Each term doubles.' },
  { id: 'r-m3', kind: 'Math & Logic', q: 'You have 3 apples and you take away 2. How many apples do YOU have?', a: '2', hint: 'Who took them?', why: 'You took 2, so you hold 2.' },
  { id: 'r-m4', kind: 'Math & Logic', q: 'A three-digit number has a tens digit that is 5 more than its ones digit, and a hundreds digit that is 8 less than its tens digit. What is it?', a: '194', hint: 'The tens digit must be at least 8 for the hundreds digit to be positive.', why: 'Tens = 9, ones = 4, hundreds = 1. Tens 8 would need ones 3 and hundreds 0, which is not a three-digit number.' },
  { id: 'r-m5', kind: 'Math & Logic', q: 'What comes next? 1, 1, 2, 3, 5, 8, ?', a: '13', hint: 'Add the last two numbers.', why: 'Fibonacci: 5 + 8 = 13.' },
  { id: 'r-m6', kind: 'Math & Logic', q: 'How many months of the year have 28 days?', a: 'All 12', hint: 'Not just February.', why: 'Every month has at least 28 days.' },
  { id: 'r-m7', kind: 'Math & Logic', q: 'A clock takes 5 seconds to strike 6 o’clock, with equal gaps between strikes. How long does it take to strike 12?', a: '11 seconds', hint: 'Count the gaps, not the strikes.', why: '6 strikes have 5 gaps, so each gap is 1 s. 12 strikes have 11 gaps.' },
  { id: 'r-m8', kind: 'Math & Logic', q: 'Two fathers and two sons go fishing. Each catches one fish, yet only 3 fish are caught. How?', a: 'Three people: a grandfather, his son, and his grandson', hint: 'One person can be both a father and a son.' },
  { id: 'r-m9', kind: 'Math & Logic', q: 'Evaluate 10 + 10 × 10 ÷ 10 − 10.', a: '10', hint: 'Multiplication and division come first, left to right.', why: '10 × 10 = 100, 100 ÷ 10 = 10, then 10 + 10 − 10 = 10.' },
  { id: 'r-m10', kind: 'Math & Logic', q: 'Which weighs more: 1 kg of cotton or 1 kg of iron?', a: 'They weigh the same', hint: 'Look at the units.' },
  { id: 'r-m11', kind: 'Math & Logic', q: 'What letter comes next? J, F, M, A, M, J, ?', a: 'J (July)', hint: 'Think of the calendar.', why: 'They are the first letters of the months.' },
  { id: 'r-m12', kind: 'Math & Logic', q: 'What comes next? 3, 6, 11, 18, 27, ?', a: '38', hint: 'Look at the differences between terms.', why: 'Differences are 3, 5, 7, 9, so the next is +11: 27 + 11 = 38.' },
  // ── Computer science ──
  { id: 'r-c1', kind: 'Computer Science', q: 'What is the decimal value of the binary number 1010?', a: '10', hint: 'Place values from the right: 1, 2, 4, 8.', why: '8 + 2 = 10.' },
  { id: 'r-c2', kind: 'Computer Science', q: 'I am a small, fast memory that sits close to the CPU and stores recently used data. What am I?', a: 'Cache', hint: 'It sounds like “cash”.' },
  { id: 'r-c3', kind: 'Computer Science', q: 'I am made of 8 bits. What am I?', a: 'A byte', hint: 'A very common unit of storage.' },
  { id: 'r-c4', kind: 'Computer Science', q: 'I scramble data so that only someone with the right key can read it. What am I?', a: 'Encryption', hint: 'HTTPS uses me.' },
  { id: 'r-c5', kind: 'Computer Science', q: 'What is the smallest number of bits needed to count from 0 to 15?', a: '4 bits', hint: 'How many different values can n bits hold?', why: '4 bits give 2⁴ = 16 values, which is exactly 0 to 15.' },
  { id: 'r-c6', kind: 'Computer Science', q: 'I translate a website name like “example.com” into the numeric address a computer uses. What am I?', a: 'DNS (Domain Name System)', hint: 'The internet’s phone book.' },
  { id: 'r-xw7', kind: 'Word', q: 'What can travel around the world while staying in a corner?', a: 'A stamp', hint: 'Look at the top corner of an envelope.' },
  { id: 'r-xw8', kind: 'Word', q: 'The more of me you take, the more you leave behind. What am I?', a: 'Footsteps', hint: 'Think about walking on sand.' },
  { id: 'r-xw9', kind: 'Word', q: 'What has a head and a tail but no body?', a: 'A coin', hint: 'You flip it to decide things.' },
  { id: 'r-xw10', kind: 'Word', q: 'What word becomes shorter when you add two letters to it?', a: 'Short', hint: 'Add -er.' },
  { id: 'r-xm7', kind: 'Math & Logic', q: 'A farmer has 17 sheep. All but 9 run away. How many are left?', a: '9', hint: 'Read "all but" carefully.', why: '"All but 9" means 9 stay.' },
  { id: 'r-xm8', kind: 'Math & Logic', q: 'What is the next number: 2, 3, 5, 9, 17, ?', a: '33', hint: 'Look at the differences.', why: 'Differences are 1, 2, 4, 8, so the next is 16: 17 + 16 = 33.' },
  { id: 'r-xm9', kind: 'Math & Logic', q: 'If it takes 5 machines 5 minutes to make 5 widgets, how long do 100 machines take to make 100 widgets?', a: '5 minutes', hint: 'Find the time for one machine to make one widget.', why: 'Each machine makes one widget in 5 minutes, so 100 machines make 100 in 5 minutes.' },
  { id: 'r-xm10', kind: 'Math & Logic', q: 'I am a two-digit number. My digits add up to 9 and reversing me gives a number 27 larger. Who am I?', a: '36', hint: 'Try pairs of digits that add to 9.', why: '63 - 36 = 27 and 3 + 6 = 9.' },
  { id: 'r-xc7', kind: 'Computer Science', q: 'I am a set of rules that decides which traffic may enter or leave a network. What am I?', a: 'A firewall', hint: 'Named after a wall that stops a spreading blaze.' },
  { id: 'r-xc8', kind: 'Computer Science', q: 'How many different values can 1 byte store?', a: '256', hint: 'A byte is 8 bits.', why: '2^8 = 256 (0 to 255).' },
  { id: 'r-xc9', kind: 'Computer Science', q: 'Which data structure works on "last in, first out"?', a: 'A stack', hint: 'Think of a pile of plates.' },
  { id: 'r-xc10', kind: 'Computer Science', q: 'What do we call the process of finding and fixing mistakes in code?', a: 'Debugging', hint: 'The word has an insect in it.' },
];

const normRiddle = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
{
  const seen = new Set<string>();
  const unique = RIDDLES.filter(r => {
    const k = normRiddle(r.q);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  RIDDLES.length = 0;
  RIDDLES.push(...unique);
  for (const r of [...X2_RIDDLES, ...X5_RIDDLES]) {
    const k = normRiddle(r.q);
    if (!RIDDLES.some(y => y.id === r.id) && !seen.has(k)) { seen.add(k); RIDDLES.push(r); }
  }
}
import { X6_RIDDLES } from '../expansions/expansionAllSections';
import { X7_RIDDLES } from '../expansions/expansionAllSections2';
import { X8_RIDDLES } from '../expansions/expansionAllSections3';
import { X9_RIDDLES } from '../expansions/expansionAllSections4';
import { X10_RIDDLES } from '../expansions/expansionAllSections5';
import { X11_RIDDLES } from '../expansions/expansionAllSections6';
import { X12_RIDDLES } from '../expansions/expansionAllSections7';
import { X13_RIDDLES } from '../expansions/expansionAllSections8';
import { X14_RIDDLES } from '../expansions/expansionAllSections9';
import { X15_RIDDLES } from '../expansions/expansionAllSections10';
import { X16_RIDDLES } from '../expansions/expansionV1151RichData';
import { X18_RIDDLES } from '../expansions/expansionV1153RichData';
import { X19_RIDDLES } from '../expansions/expansionV1154Nexus';
import { X20_RIDDLES } from '../expansions/expansionV1160Atlas';
import { X21_RIDDLES } from '../expansions/expansionV1161StudyPack';
for (const r of [...X6_RIDDLES, ...X7_RIDDLES, ...X8_RIDDLES, ...X9_RIDDLES, ...X10_RIDDLES, ...X11_RIDDLES, ...X12_RIDDLES, ...X13_RIDDLES, ...X14_RIDDLES, ...X15_RIDDLES, ...X16_RIDDLES, ...X18_RIDDLES, ...X19_RIDDLES, ...X20_RIDDLES, ...X21_RIDDLES]) {
  if (!RIDDLES.some(y => y.id === r.id || normRiddle(y.q) === normRiddle(r.q))) RIDDLES.push(r);
}

/** The riddle of the day cycles through the list by local date. */
export function riddleOfDay(day: number): Riddle {
  return RIDDLES[((day % RIDDLES.length) + RIDDLES.length) % RIDDLES.length];
}

/** Riddle ids the person has marked solved (on this device only). */
export const RIDDLES_SOLVED_KEY = 'nova_riddles_solved';
