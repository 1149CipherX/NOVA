import { X_URDU } from '../expansions/contentExtra';
import { X_PY_EXERCISES } from '../expansions/expansion';
import { X5_PY_EXERCISES } from '../expansions/contentPack5';
// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · TOOL DATA — Urdu dictionary, Python exercises, Wordle words
// ═════════════════════════════════════════════════════════════════════════════
// URDU_DICT (Doc Studio → Urdu dictionary; search matches all three fields)
//   { u: 'قمر', r: 'qamar', e: 'moon' },
//
// PY_EXERCISES (Python Lab — 20 exercises, +15 XP each, progress by index)
//   {
//     title: 'Short name',
//     prompt: 'Exactly what to print/do.',
//     hint: 'One-line nudge (shown on demand).',
//     starter: 'prefilled = "code"\n',          // may be ''
//     expected: ['line 1', 'line 2'],            // EXACT output lines, in order
//   },
//   CONTRACT: the checker runs src/lib/python.ts and compares trimmed output
//   lines to `expected`. The sandbox supports: print, variables, arithmetic,
//   strings + f-strings, lists, len/abs/int/float/str/round/min/max/sum,
//   for-in range()/list, if/elif/else, comments. NO while/import/def, and one
//   number type (240/3 prints 80, not 80.0). Verify your expected output by
//   running the solution in Python Lab before committing.
//   ⚠ Progress is stored by index (nova_python_done) — APPEND new exercises at
//   the END so solved checkmarks stay attached to the right exercise.
//
// WORDLE_WORDS (Arcade → Wordle; daily answer = hash(date) % length)
//   Append lowercase 5-letter words to the space-separated string. The same
//   list is the guess dictionary, so every answer is always guessable.
//   Changing the list changes future daily answers — that's fine and honest.
// ═════════════════════════════════════════════════════════════════════════════

export interface UrduWord { u: string; r: string; e: string }
export const URDU_DICT: UrduWord[] = [
  { u: 'کتاب', r: 'kitaab', e: 'book' }, { u: 'قلم', r: 'qalam', e: 'pen' },
  { u: 'علم', r: 'ilm', e: 'knowledge' }, { u: 'استاد', r: 'ustaad', e: 'teacher' },
  { u: 'شاگرد', r: 'shaagird', e: 'student' }, { u: 'مدرسہ', r: 'madrasa', e: 'school' },
  { u: 'دوست', r: 'dost', e: 'friend' }, { u: 'محبت', r: 'mohabbat', e: 'love' },
  { u: 'صبر', r: 'sabr', e: 'patience' }, { u: 'شکر', r: 'shukr', e: 'gratitude' },
  { u: 'امید', r: 'umeed', e: 'hope' }, { u: 'خواب', r: 'khwaab', e: 'dream' },
  { u: 'رات', r: 'raat', e: 'night' }, { u: 'دن', r: 'din', e: 'day' },
  { u: 'صبح', r: 'subah', e: 'morning' }, { u: 'شام', r: 'shaam', e: 'evening' },
  { u: 'پانی', r: 'paani', e: 'water' }, { u: 'روٹی', r: 'roti', e: 'bread' },
  { u: 'گھر', r: 'ghar', e: 'home' }, { u: 'راستہ', r: 'raasta', e: 'path / way' },
  { u: 'منزل', r: 'manzil', e: 'destination' }, { u: 'سفر', r: 'safar', e: 'journey' },
  { u: 'وقت', r: 'waqt', e: 'time' }, { u: 'محنت', r: 'mehnat', e: 'hard work' },
  { u: 'کامیابی', r: 'kaamyaabi', e: 'success' }, { u: 'ناکامی', r: 'naakaami', e: 'failure' },
  { u: 'کوشش', r: 'koshish', e: 'effort / attempt' }, { u: 'سوچ', r: 'soch', e: 'thought' },
  { u: 'سمجھ', r: 'samajh', e: 'understanding' }, { u: 'یاد', r: 'yaad', e: 'memory' },
  { u: 'دل', r: 'dil', e: 'heart' }, { u: 'دماغ', r: 'dimagh', e: 'brain / mind' },
  { u: 'آنکھ', r: 'aankh', e: 'eye' }, { u: 'کان', r: 'kaan', e: 'ear' },
  { u: 'زبان', r: 'zubaan', e: 'tongue / language' }, { u: 'ہاتھ', r: 'haath', e: 'hand' },
  { u: 'پاؤں', r: 'paon', e: 'foot' }, { u: 'سر', r: 'sar', e: 'head' },
  { u: 'چاند', r: 'chaand', e: 'moon' }, { u: 'سورج', r: 'sooraj', e: 'sun' },
  { u: 'ستارہ', r: 'sitaara', e: 'star' }, { u: 'آسمان', r: 'aasmaan', e: 'sky' },
  { u: 'زمین', r: 'zameen', e: 'earth / land' }, { u: 'ہوا', r: 'hawa', e: 'air / wind' },
  { u: 'بارش', r: 'baarish', e: 'rain' }, { u: 'روشنی', r: 'roshni', e: 'light' },
  { u: 'اندھیرا', r: 'andhera', e: 'darkness' }, { u: 'سچ', r: 'sach', e: 'truth' },
  { u: 'جھوٹ', r: 'jhoot', e: 'lie / falsehood' }, { u: 'انصاف', r: 'insaaf', e: 'justice' },
  { u: 'حق', r: 'haq', e: 'right / truth' }, { u: 'فرض', r: 'farz', e: 'duty / obligation' },
  { u: 'نماز', r: 'namaaz', e: 'prayer' }, { u: 'روزہ', r: 'roza', e: 'fast' },
  { u: 'صدقہ', r: 'sadqa', e: 'charity' }, { u: 'دعا', r: 'dua', e: 'supplication' },
  { u: 'خوشی', r: 'khushi', e: 'happiness' }, { u: 'غم', r: 'gham', e: 'sorrow' },
  { u: 'ہمت', r: 'himmat', e: 'courage' }, { u: 'شکریہ', r: 'shukriya', e: 'thank you' },
  { u: 'عزت', r: 'izzat', e: 'respect / honour' }, { u: 'امتحان', r: 'imtihaan', e: 'examination' },
  { u: 'نتیجہ', r: 'nateeja', e: 'result / outcome' }, { u: 'سوال', r: 'sawaal', e: 'question' },
  { u: 'جواب', r: 'jawaab', e: 'answer' }, { u: 'الفاظ', r: 'alfaaz', e: 'words' },
  { u: 'معنی', r: 'maani', e: 'meaning' }, { u: 'تاریخ', r: 'taareekh', e: 'history / date' },
  { u: 'سائنس', r: 'science', e: 'science' }, { u: 'تحقیق', r: 'tahqeeq', e: 'research' },
  { u: 'امن', r: 'amn', e: 'peace' }, { u: 'وعدہ', r: 'waada', e: 'promise' },
];

export interface PyExercise { title: string; prompt: string; hint: string; starter: string; expected: string[] }
export const PY_EXERCISES: PyExercise[] = [
  { title: 'Hello, NOVA', prompt: 'Print exactly: Hello, NOVA!', hint: 'print("…")', starter: '# your first line\n', expected: ['Hello, NOVA!'] },
  { title: 'Multiply two variables', prompt: 'Set a = 7 and b = 3, then print their product.', hint: 'print(a * b)', starter: 'a = 7\n', expected: ['21'] },
  { title: 'Sum 1 to 10', prompt: 'Use a for-loop with range to print the sum of 1…10 (55).', hint: 'total += i inside the loop, print after it', starter: 'total = 0\nfor i in range(1, 11):\n    ', expected: ['55'] },
  { title: 'Even numbers', prompt: 'Print even numbers 2, 4, 6, 8, 10 — one per line.', hint: 'range(2, 11, 2)', starter: '', expected: ['2', '4', '6', '8', '10'] },
  { title: 'FizzBuzz (1–15)', prompt: 'Print 1…15, but multiples of 3 → Fizz, of 5 → Buzz, of both → FizzBuzz.', hint: 'check % 15 first, then % 3, then % 5', starter: 'for i in range(1, 16):\n    ', expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
  { title: 'Table of 7', prompt: 'Print 7, 14, 21, 28, 35 on separate lines.', hint: 'print(7 * i)', starter: 'for i in range(1, 6):\n    ', expected: ['7', '14', '21', '28', '35'] },
  { title: 'Repeat a string', prompt: 'Print "ababab" using string multiplication.', hint: '"ab" * 3', starter: '', expected: ['ababab'] },
  { title: 'Maximum of a list', prompt: 'Print the largest of [3, 9, 2].', hint: 'max([...])', starter: 'nums = [3, 9, 2]\n', expected: ['9'] },
  { title: 'Average marks', prompt: 'Print the average of [80, 90, 70]. (This sandbox has one number type, so it prints 80.)', hint: 'sum(marks) / len(marks)', starter: 'marks = [80, 90, 70]\n', expected: ['80'] },
  { title: 'Countdown', prompt: 'Print 5 4 3 2 1 on separate lines, then nothing else.', hint: 'range(5, 0, -1)', starter: '', expected: ['5', '4', '3', '2', '1'] },
  { title: 'Grade classifier', prompt: 'score = 85. Print "A" if ≥80, "B" if ≥70, else "C".', hint: 'if / elif / else with a colon', starter: 'score = 85\n', expected: ['A'] },
  { title: 'List accumulator', prompt: 'Sum [1,2,3,4,5] with a loop (not sum()) and print 15.', hint: 'total = 0, then total += n', starter: 'nums = [1, 2, 3, 4, 5]\ntotal = 0\n', expected: ['15'] },
  { title: 'Squares', prompt: 'Print squares of 1…5: 1 4 9 16 25.', hint: 'i ** 2', starter: '', expected: ['1', '4', '9', '16', '25'] },
  { title: 'Factorial of 5', prompt: 'Compute 5! with a loop and print 120.', hint: 'result = 1; result *= i', starter: 'result = 1\n', expected: ['120'] },
  { title: 'Fibonacci ×8', prompt: 'Print the first 8 Fibonacci numbers starting 0, 1 — one per line.', hint: 'use a temp: t = a + b, then a = b, b = t', starter: 'a = 0\nb = 1\nfor i in range(8):\n    print(a)\n    ', expected: ['0', '1', '1', '2', '3', '5', '8', '13'] },
  { title: 'Join strings', prompt: 'Build "NOVA ✦" from two variables and print it.', hint: 'plus joins strings', starter: 'first = "NOVA"\n', expected: ['NOVA ✦'] },
  { title: 'f-strings', prompt: 'name = "Ali", marks = 91 → print: Ali scored 91', hint: 'f"{name} scored {marks}"', starter: 'name = "Ali"\nmarks = 91\n', expected: ['Ali scored 91'] },
  { title: 'Length of a word', prompt: 'Print the number of letters in "Pakistan" (8).', hint: 'len("Pakistan")', starter: '', expected: ['8'] },
  { title: 'Divisible by both', prompt: 'n = 12. Print "both" if divisible by 3 and 4, else "no".', hint: 'if n % 3 == 0 and n % 4 == 0:', starter: 'n = 12\n', expected: ['both'] },
  { title: 'Star triangle', prompt: 'Print *, **, ***, **** on four lines.', hint: 'print("*" * i)', starter: 'for i in range(1, 5):\n    ', expected: ['*', '**', '***', '****'] },
];

export const WORDLE_WORDS = ('about above abuse actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter among anger angle angry apart apple apply arena argue arise array aside asset audio audit avoid awake award aware badly baker bases basic basis beach began begin being below bench birth black blame blank blast blind block blood board boost booth bound brain brand bread break breed brief bring broad broke brown build built buyer cable carry catch cause chain chair chart chase cheap check chest chief child china chose civil claim class clean clear click clock close coach coast could count court cover craft crash cream crime cross crowd crown curve cycle daily dance dealt death debut delay depth doing doubt dozen draft drama drawn dream dress drill drink drive drove dying eager early earth eight elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fault fiber field fifth fifty fight final first fixed flash fleet floor fluid focus force forth forty forum found frame frank fraud fresh front fruit fully funny giant given glass globe going grace grade grand grant grass great green gross group grown guard guess guest guide happy heart heavy hence night horse hotel house human ideal image index inner input issue joint judge known label large laser later laugh layer learn lease least leave legal level light limit links lives local logic loose lower lucky lunch magic major maker march match maybe mayor meant media metal might minor minus mixed model money month moral motor mount mouse mouth moved movie music needs never newly noise north noted novel nurse occur ocean offer often order other ought paint panel paper party peace phase phone photo piece pilot pitch place plain plane plant plate point pound power press price pride prime print prior prize proof proud prove queen quick quiet quite radio raise range rapid ratio reach ready refer right rival river robot roman rough round route royal rural scale scene scope score sense serve seven shall shape share sharp sheet shelf shell shift shirt shock shoot short shown sight since sixth sixty sized skill sleep slide small smart smile smoke solid solve sorry sound south space spare speak speed spend spent split spoke sport staff stage stake stand start state steam steel stick still stock stone stood store storm story strip stuck study stuff style sugar suite super sweet table taken taste taxes teach teeth thank theft their theme there these thick thing think third those three threw throw tight times tired title today topic total touch tough tower track trade train treat trend trial tried tries truck truly trust truth twice under undue union unity until upper upset urban usage usual valid value video virus visit vital voice waste watch water wheel where which while white whole whose woman women world worry worse worst would write wrong wrote yield young youth amber angel angle ankle apple armor arrow asset atlas bacon badge bagel baker batch baton berry birch bison blade blaze blend bless bloom blush board boast brace braid brake brand brass brave bread brick bride brief brisk broad brook brush cabin camel canal candy canoe canon cargo cedar chain chalk charm chart chase cheap cheat cheek cheer chess chest chick chill chime choir chord chunk cider cigar civic claim clamp clang clash clasp clean clear cleft clerk click cliff climb cling cloak clock clone close cloth cloud clown coach coast coral couch count court cover crack craft crane crash crate crawl craze cream creek crest crisp cross crowd crown crush crust curve cycle delta demon dense depot devil diary digit diner eagle elbow elder ember empty epoch equal equip erode erupt essay evade event exalt excel exert exile extra fable facet fairy fancy farce fatal feast femur ferry fiber fierce fiery finalist flair flake flame flank flare flask fleet flesh float flock flood floor flora floss flour fluid fluke flush flute focal forge forum fossil found foyer frail frank fraud freak fresh front frost frown fruit fudge funky funny fused gable gauge gavel geese genie genre ghost giant giddy given glare glass gleam glide globe gloom glory gloss glove glowing grape grasp grass grate gravel gravy graze great greed green greet grief grill grind groan groom grope gross group grove growl gruff grunt guard guess guest guide guild guilt guise guitar gully gummy gusty habit halo handy hardy harsh haste hasty hatch haunt haven hazel heart heavy hedge heist helix hello hence herbs heron hinge hippo hobby hoist holly honey honor horse hotel hound house hover human humor husky hyper icicle ideal idiom idiot idler igloo image imbue imply inane index inept inert infer ingot inner input inset inter intro ionic irate irony issue ivory jaunt jazzy jelly jerky jetty jewel jiffy joint joker jolly joust judge juice juicy jumbo jumpy junta juror karma kayak kebab khaki kiosk kitty knack knead kneel knelt knife knock knoll known koala kudos label labor laced ladle lager lance lanky lapel lapse large laser latch later lathe laugh layer leach leafy learn lease leash least leave ledge leech legal lemon lemur level lever libel light lilac limbo limit linen liner linger linky links lions lipstick literal liver llama lobby local locks locus lodge lofty logic login lolly lonely looser torso totem touch tough towel tower toxic trace track tract trade trail train trait tramp trash trawl tread treat trend triad trial tribe trick tried trigger tripe trite troll troop trope trout truce truck truly trump trunk trust truth tulip tummy tumor tuner tunic turbo tutor twang tweak tweed tweet twice twine twirl twist tycoon udder ulcer ultra umber uncle under undue unify union unite unity until upper upset urban urine usage usher using usual usurp utter vague valet valid valor value valve vapor vault vaunt vegan venom venue verge verse verve vesta vexed vicar video vigil vigor villa vinyl viola viper viral virus visit visor vista vital vivid vixen vocal vodka vogue voice voila vomit voter vouch vowel vulgar vroom wafer wager wagon waist waive waken waltz wane warren waste watch water waver waxen weary weave wedge weeded weigh weird whale wharf wheat wheel wheeze whelp where which whiff while whine whiny whirl whisk white whole whoop whose wicker widen widow width wield wile willow willy wince winch windy winner winter wiper wired wiser witch witty waltz woman women woody woozy wordy world worry worse worst worth would wound woven wrack wrath wreak wreck wrest wring wrist write wrong wrote wrung wryly xenon xerox xebec yacht yearn yeast yield young youth zebra zestful zincy zippy zonal zoned').split(' ').filter((w, i, a) => /^[a-z]{5}$/.test(w) && a.indexOf(w) === i);

export const V411_PY_EXERCISES: PyExercise[] = [
  { title: 'Sort numbers', prompt: 'Print [2, 4, 7, 9] in ascending order using sorted().', hint: 'sorted([9, 2, 7, 4])', starter: '', expected: ['[2, 4, 7, 9]'] },
  { title: 'Reverse a word', prompt: 'Print the letters of NOVA in reverse order as a list.', hint: 'list(reversed("NOVA"))', starter: '', expected: ["['A', 'V', 'O', 'N']"] },
  { title: 'Check data type', prompt: 'Create score = 95 and print type(score).', hint: 'print(type(score))', starter: 'score = 95\n', expected: ["<class 'int'>"] },
  { title: 'Any positive?', prompt: 'Use any() to check whether [0, 0, 5] contains a truthy value.', hint: 'print(any([0, 0, 5]))', starter: '', expected: ['True'] },
  { title: 'All values present', prompt: 'Use all() to check [1, 2, 3].', hint: 'print(all([1, 2, 3]))', starter: '', expected: ['True'] },
  { title: 'Convert text to list', prompt: 'Convert the word CODE into a list of characters and print it.', hint: 'list("CODE")', starter: '', expected: ["['C', 'O', 'D', 'E']"] },
  { title: 'Count passing marks', prompt: 'Count how many marks in [45, 72, 81, 39, 90] are at least 50.', hint: 'Start count = 0; loop through marks and use if mark >= 50.', starter: 'marks = [45, 72, 81, 39, 90]\ncount = 0\n', expected: ['3'] },
  { title: 'Find the smallest', prompt: 'Print the smallest value in [14, 3, 27, 8].', hint: 'min([...])', starter: '', expected: ['3'] },
  { title: 'Running total', prompt: 'Print the cumulative total after each value in [2, 4, 6].', hint: 'total += n, then print(total) inside the loop.', starter: 'total = 0\nfor n in [2, 4, 6]:\n    ', expected: ['2', '6', '12'] },
  { title: 'Boolean conversion', prompt: 'Convert 0 and 5 to booleans and print each result.', hint: 'bool(0) and bool(5)', starter: '', expected: ['False', 'True'] },
];

import { X15_URDU_DICT } from '../expansions/expansionAllSections10';
URDU_DICT.push(...X_URDU.filter(x => !URDU_DICT.some(y => y.u === x.u)));
URDU_DICT.push(...X15_URDU_DICT.filter(x => !URDU_DICT.some(y => y.u === x.u)));
PY_EXERCISES.push(...X_PY_EXERCISES.filter(x => !PY_EXERCISES.some(y => y.title === x.title)));
PY_EXERCISES.push(...V411_PY_EXERCISES.filter(x => !PY_EXERCISES.some(y => y.title === x.title)));
PY_EXERCISES.push(...X5_PY_EXERCISES.filter(x => !PY_EXERCISES.some(y => y.title === x.title)));

export const MORE_V1160_PY_EXERCISES: PyExercise[] = [
  { title: 'Swap two numbers', prompt: 'Given x = 10 and y = 25, swap them and print x then y.', hint: 't = x; x = y; y = t', starter: 'x = 10\ny = 25\n', expected: ['25', '10'] },
  { title: 'Celsius to Fahrenheit', prompt: 'Convert c = 25 to Fahrenheit using (c * 9 / 5) + 32 and print.', hint: 'f = c * 9 / 5 + 32', starter: 'c = 25\n', expected: ['77'] },
  { title: 'Count vowels', prompt: 'Count vowels in word = "Islamabad" (case-insensitive) and print the count.', hint: 'Loop ch in word and check ch in "aeiouAEIOU"', starter: 'word = "Islamabad"\ncount = 0\n', expected: ['4'] },
  { title: 'Odd numbers sum', prompt: 'Print the sum of odd numbers from 1 to 9 (inclusive).', hint: 'range(1, 10, 2)', starter: 'total = 0\n', expected: ['25'] },
  { title: 'Square of evens', prompt: 'For i in [2, 4, 6], print each i ** 2 on its own line.', hint: 'for i in [2, 4, 6]: print(i ** 2)', starter: '', expected: ['4', '16', '36'] },
  { title: 'Triangle perimeter', prompt: 'Sides a = 5, b = 7, c = 9. Print "Perimeter = 21" using an f-string.', hint: 'f"Perimeter = {a + b + c}"', starter: 'a = 5\nb = 7\nc = 9\n', expected: ['Perimeter = 21'] },
  { title: 'Filter marks >= 60', prompt: 'From [45, 62, 88, 55, 71], print every mark >= 60 on its own line.', hint: 'if m >= 60: print(m)', starter: 'marks = [45, 62, 88, 55, 71]\n', expected: ['62', '88', '71'] },
  { title: 'Range step 5', prompt: 'Print 5, 10, 15, 20 on separate lines using range(5, 25, 5).', hint: 'for n in range(5, 25, 5): print(n)', starter: '', expected: ['5', '10', '15', '20'] },
  { title: 'Absolute difference', prompt: 'Print abs(12 - 29).', hint: 'print(abs(12 - 29))', starter: '', expected: ['17'] },
  { title: 'Powers of 2', prompt: 'Print 2**0 up to 2**4 (1, 2, 4, 8, 16), one per line.', hint: 'for p in range(5): print(2 ** p)', starter: '', expected: ['1', '2', '4', '8', '16'] },
  { title: 'Max minus Min', prompt: 'From nums = [11, 4, 19, 7], print max(nums) - min(nums).', hint: 'print(max(nums) - min(nums))', starter: 'nums = [11, 4, 19, 7]\n', expected: ['15'] },
  { title: 'Word banner', prompt: 'For ch in "CS": print each uppercase character wrapped like [C], [S].', hint: 'f"[{ch}]"', starter: 'for ch in "CS":\n    ', expected: ['[C]', '[S]'] },
  { title: 'Negative count', prompt: 'Count how many values in [3, -1, 0, -5, 8, -2] are < 0.', hint: 'if n < 0: count += 1', starter: 'vals = [3, -1, 0, -5, 8, -2]\ncount = 0\n', expected: ['3'] },
  { title: 'Sum of squares (1..4)', prompt: 'Compute 1*1 + 2*2 + 3*3 + 4*4 with a loop and print 30.', hint: 'total += i * i', starter: 'total = 0\n', expected: ['30'] },
  { title: 'Exact pass/fail report', prompt: 'marks = 49. Print "Pass" if marks >= 50 else "Supplementary".', hint: 'if marks >= 50: ... else: ...', starter: 'marks = 49\n', expected: ['Supplementary'] },
];

PY_EXERCISES.push(...MORE_V1160_PY_EXERCISES.filter(x => !PY_EXERCISES.some(y => y.title === x.title)));

import { X6_URDU_DICT } from '../expansions/expansionAllSections';
import { X7_URDU_DICT } from '../expansions/expansionAllSections2';
import { X8_URDU_DICT } from '../expansions/expansionAllSections3';
import { X9_URDU_DICT } from '../expansions/expansionAllSections4';
import { X10_URDU_DICT } from '../expansions/expansionAllSections5';
import { X11_URDU_DICT } from '../expansions/expansionAllSections6';
import { X12_URDU_DICT } from '../expansions/expansionAllSections7';
import { X13_URDU_DICT } from '../expansions/expansionAllSections8';
import { X14_URDU_DICT } from '../expansions/expansionAllSections9';
for (const w of [...X6_URDU_DICT, ...X7_URDU_DICT, ...X8_URDU_DICT, ...X9_URDU_DICT, ...X10_URDU_DICT, ...X11_URDU_DICT, ...X12_URDU_DICT, ...X13_URDU_DICT, ...X14_URDU_DICT]) {
  if (!URDU_DICT.some(y => y.u === w.u || y.r.toLowerCase() === w.r.toLowerCase())) URDU_DICT.push(w);
}
