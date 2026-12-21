// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · GLOSSARY — short exam-friendly definitions, written as study aids.
// `s` is a subject short code: CS · PHY · MATH · ENG · PAK.
// HOW TO ADD: append { t: 'Term', s: 'CS', d: 'Definition…' }. Duplicates by term+subject are ignored.
// ═════════════════════════════════════════════════════════════════════════════
import { X_GLOSSARY } from '../expansions/expansion';
import { X2_GLOSSARY } from '../expansions/expansion2';
export interface Term { t: string; s: 'CS' | 'PHY' | 'MATH' | 'ENG' | 'PAK'; d: string }
export const GLOSSARY_SUBJECTS: { s: Term['s']; name: string }[] = [
  { s: 'CS', name: 'Computer Science' }, { s: 'PHY', name: 'Physics' }, { s: 'MATH', name: 'Mathematics' }, { s: 'ENG', name: 'English' }, { s: 'PAK', name: 'Pakistan Studies' },
];
const T = (s: Term['s'], t: string, d: string): Term => ({ s, t, d });

export const GLOSSARY: Term[] = [
  // ── Computer Science ──
  T('CS', 'Algorithm', 'A finite, ordered set of unambiguous steps that solves a problem or completes a task.'),
  T('CS', 'Abstraction', 'Hiding unnecessary detail so that only the information relevant to the problem remains.'),
  T('CS', 'Decomposition', 'Breaking a complex problem into smaller, more manageable parts.'),
  T('CS', 'Pattern recognition', 'Spotting similarities or repeating features in problems or data to reuse solutions.'),
  T('CS', 'Pseudocode', 'An informal, language-independent description of an algorithm written in structured plain English.'),
  T('CS', 'Flowchart', 'A diagram that shows the steps and decisions of an algorithm using standard symbols and arrows.'),
  T('CS', 'Trace table', 'A table used to follow variable values step by step while dry-running an algorithm.'),
  T('CS', 'Variable', 'A named storage location in memory whose value can change while a program runs.'),
  T('CS', 'Constant', 'A named value that does not change during program execution.'),
  T('CS', 'Data type', 'The kind of value a variable holds, such as integer, float, string or Boolean.'),
  T('CS', 'Iteration', 'Repeating a block of instructions, using a loop, until a condition is met.'),
  T('CS', 'Selection', 'Choosing between different paths in a program using conditions (if / else).'),
  T('CS', 'Function', 'A named, reusable block of code that may take inputs (parameters) and return a result.'),
  T('CS', 'Debugging', 'Finding and fixing errors (bugs) in a program.'),
  T('CS', 'Syntax error', 'A mistake that breaks the rules of the programming language so the program will not run.'),
  T('CS', 'Logic error', 'A mistake in the algorithm that lets the program run but produce wrong results.'),
  T('CS', 'Compiler', 'Software that translates an entire program into machine code before it runs.'),
  T('CS', 'Interpreter', 'Software that translates and runs a program one statement at a time.'),
  T('CS', 'Binary', 'A base-2 number system using only the digits 0 and 1.'),
  T('CS', 'Bit / byte', 'A bit is a single 0 or 1; a byte is a group of 8 bits.'),
  T('CS', 'RAM', 'Volatile main memory that temporarily holds data and programs currently in use.'),
  T('CS', 'ROM', 'Non-volatile memory that keeps essential start-up instructions even when power is off.'),
  T('CS', 'CPU', 'The processor that fetches, decodes and executes instructions.'),
  T('CS', 'Operating system', 'System software that manages hardware, memory, files and applications.'),
  T('CS', 'Database', 'An organised collection of data stored so it can be easily searched, updated and managed.'),
  T('CS', 'Firewall', 'A security system that filters network traffic according to rules.'),
  T('CS', 'Encryption', 'Scrambling data using a key so only authorised parties can read it.'),
  T('CS', 'Phishing', 'A deceptive message that tricks people into revealing passwords or personal data.'),
  T('CS', 'Malware', 'Malicious software designed to damage, spy on or take control of a device.'),
  T('CS', 'Two-factor authentication', 'Verifying identity with two different kinds of proof, such as a password plus a one-time code.'),
  T('CS', 'Cloud computing', 'Delivering computing services (storage, servers, software) over the Internet on demand.'),
  T('CS', 'Internet of Things', 'Networked physical devices with sensors that collect and exchange data.'),
  T('CS', 'Machine learning', 'Building models that learn patterns from data to make predictions or decisions.'),
  T('CS', 'Big data', 'Data sets so large, fast or varied that special tools are needed to store and analyse them.'),
  T('CS', 'Open source', 'Software whose source code is publicly available to use, study, modify and share under a licence.'),
  T('CS', 'MVP', 'Minimum Viable Product — the smallest working version of a product used to test an idea with real users.'),

  // ── Physics ──
  T('PHY', 'Gravitational field strength', 'The gravitational force per unit mass at a point (g = F/m).'),
  T('PHY', 'Geostationary orbit', 'A circular orbit above the equator with a period of 24 h, so the satellite stays over one point.'),
  T('PHY', 'Simple harmonic motion', 'Oscillation in which acceleration is proportional to displacement and directed toward equilibrium.'),
  T('PHY', 'Amplitude', 'The maximum displacement of an oscillating system from its equilibrium position.'),
  T('PHY', 'Frequency', 'The number of complete oscillations or cycles per second, measured in hertz.'),
  T('PHY', 'Period', 'The time taken for one complete oscillation or cycle (T = 1/f).'),
  T('PHY', 'Resonance', 'A large increase in amplitude when a system is driven at its natural frequency.'),
  T('PHY', 'Damping', 'The loss of energy from an oscillating system, causing its amplitude to decrease.'),
  T('PHY', 'Interference', 'The superposition of waves producing regions of reinforcement and cancellation.'),
  T('PHY', 'Diffraction', 'The spreading of waves as they pass through a gap or around an obstacle.'),
  T('PHY', 'Coherent sources', 'Sources that keep a constant phase difference and have the same frequency.'),
  T('PHY', 'Capacitance', 'Charge stored per unit potential difference across a capacitor (C = Q/V); unit: farad.'),
  T('PHY', 'Dielectric', 'An insulating material between capacitor plates that increases capacitance.'),
  T('PHY', 'Reactance', 'The opposition of an inductor or capacitor to alternating current; measured in ohms.'),
  T('PHY', 'Impedance', 'The total opposition of a circuit to alternating current (combining resistance and reactance).'),
  T('PHY', 'r.m.s. value', 'The steady value of direct current or voltage that would give the same heating effect as the alternating one.'),
  T('PHY', 'Transformer', 'A device that changes alternating voltage using electromagnetic induction between two coils.'),
  T('PHY', 'Photon', 'A quantum of electromagnetic radiation with energy E = hf.'),
  T('PHY', 'Work function', 'The minimum energy needed to remove an electron from a metal surface.'),
  T('PHY', 'Threshold frequency', 'The minimum frequency of light that can eject photoelectrons from a given metal.'),
  T('PHY', 'Wave–particle duality', 'The idea that light and matter show both wave-like and particle-like behaviour.'),
  T('PHY', 'Isotopes', 'Atoms of the same element with the same number of protons but different numbers of neutrons.'),
  T('PHY', 'Half-life', 'The time for half of the radioactive nuclei in a sample to decay.'),
  T('PHY', 'Binding energy', 'The energy needed to separate a nucleus into its individual nucleons.'),
  T('PHY', 'Nuclear fission', 'The splitting of a heavy nucleus into lighter nuclei, releasing energy.'),
  T('PHY', 'Nuclear fusion', 'The joining of light nuclei into a heavier nucleus, releasing energy.'),
  T('PHY', 'Redshift', 'The stretching of light to longer wavelengths from sources moving away from the observer.'),
  T('PHY', 'Entropy', 'A measure of disorder; in an isolated system it tends to increase.'),
  T('PHY', 'Internal energy', 'The total kinetic and potential energy of the molecules in a system.'),
  T('PHY', 'Absolute zero', 'The lowest possible temperature, 0 K (−273.15 °C).'),

  // ── Mathematics ──
  T('MATH', 'Function', 'A rule that assigns exactly one output to each input in its domain.'),
  T('MATH', 'Domain', 'The set of all allowed input values of a function.'),
  T('MATH', 'Range', 'The set of all output values a function can take.'),
  T('MATH', 'Limit', 'The value a function approaches as its input approaches a given point.'),
  T('MATH', 'Continuity', 'A function is continuous at a point if its limit there equals its value, with no break or jump.'),
  T('MATH', 'Derivative', 'The instantaneous rate of change of a function; the slope of its tangent.'),
  T('MATH', 'Tangent', 'A straight line that touches a curve at a point and has the same slope as the curve there.'),
  T('MATH', 'Integral', 'The accumulated total of a quantity; the definite integral gives area under a curve.'),
  T('MATH', 'Antiderivative', 'A function whose derivative is the given function.'),
  T('MATH', 'Differential equation', 'An equation containing derivatives of an unknown function.'),
  T('MATH', 'Order of a DE', 'The highest derivative that appears in the differential equation.'),
  T('MATH', 'Conic section', 'A curve obtained by slicing a cone: circle, ellipse, parabola or hyperbola.'),
  T('MATH', 'Eccentricity', 'A number e describing how stretched a conic is: circle 0, ellipse <1, parabola 1, hyperbola >1.'),
  T('MATH', 'Focus', 'A fixed point used with a directrix to define a conic (e.g. a parabola).'),
  T('MATH', 'Directrix', 'A fixed line used with a focus to define a parabola, ellipse or hyperbola.'),
  T('MATH', 'Asymptote', 'A line that a curve approaches but never meets as it goes to infinity.'),
  T('MATH', 'Inverse function', 'A function that reverses another function; it exists if the original is one-to-one.'),
  T('MATH', 'Newton–Raphson method', 'An iterative method to approximate roots: xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ).'),
  T('MATH', 'Displacement', 'The change in position of an object, including direction.'),
  T('MATH', 'Acceleration', 'The rate of change of velocity with time.'),

  // ── English ──
  T('ENG', 'Simile', 'A comparison of two unlike things using “like” or “as”.'),
  T('ENG', 'Metaphor', 'A direct comparison saying one thing is another, without “like” or “as”.'),
  T('ENG', 'Personification', 'Giving human qualities to non-human things.'),
  T('ENG', 'Alliteration', 'Repetition of the same initial consonant sound in nearby words.'),
  T('ENG', 'Imagery', 'Language that appeals to the senses to create pictures in the reader’s mind.'),
  T('ENG', 'Symbol', 'An object, person or image that stands for a larger idea.'),
  T('ENG', 'Irony', 'A contrast between what is expected and what actually happens or is said.'),
  T('ENG', 'Satire', 'Using humour, exaggeration or irony to criticise people or society.'),
  T('ENG', 'Theme', 'The central idea or message of a text.'),
  T('ENG', 'Tone', 'The writer’s attitude toward the subject or audience.'),
  T('ENG', 'Mood', 'The feeling or atmosphere a text creates in the reader.'),
  T('ENG', 'Stanza', 'A group of lines in a poem, like a paragraph in prose.'),
  T('ENG', 'Quatrain', 'A four-line stanza.'),
  T('ENG', 'Rhyme scheme', 'The pattern of end rhymes in a poem, marked with letters such as ABAB.'),
  T('ENG', 'Protagonist', 'The main character of a story.'),
  T('ENG', 'Antagonist', 'The character or force that opposes the protagonist.'),
  T('ENG', 'Allegory', 'A story whose characters and events stand for deeper ideas, often moral or political.'),
  T('ENG', 'Foreshadowing', 'Hints early in a story about what will happen later.'),
  T('ENG', 'Point of view', 'The perspective from which a story is told (first, second or third person).'),
  T('ENG', 'Climax', 'The turning point or moment of highest tension in a plot.'),
  T('ENG', 'Active voice', 'A sentence in which the subject performs the action.'),
  T('ENG', 'Passive voice', 'A sentence in which the subject receives the action.'),
  T('ENG', 'Clause', 'A group of words with a subject and a verb; may be main (independent) or subordinate (dependent).'),
  T('ENG', 'Conjunction', 'A word that joins words, phrases or clauses (and, but, because).'),
  T('ENG', 'Précis', 'A short summary that keeps the main ideas in your own words.'),

  // ── Pakistan Studies ──
  T('PAK', 'Two-Nation Theory', 'The idea that Muslims and Hindus of the subcontinent are two distinct nations with separate identities.'),
  T('PAK', 'Lahore Resolution', 'The resolution passed on 23 March 1940 demanding independent states for Muslim-majority areas.'),
  T('PAK', 'Aligarh Movement', 'Sir Syed Ahmad Khan’s educational and social reform movement for Indian Muslims.'),
  T('PAK', 'Objectives Resolution', 'The 1949 resolution setting the guiding principles of Pakistan’s constitution.'),
  T('PAK', 'Constitution', 'The supreme law that defines the structure of the state and the rights of citizens.'),
  T('PAK', 'Federation', 'A system in which power is divided between a central government and provinces.'),
  T('PAK', 'Fundamental rights', 'Basic rights guaranteed to citizens by the constitution (Articles 8–28 in the 1973 Constitution).'),
  T('PAK', 'Parliament', 'The legislature of Pakistan, made up of the National Assembly and the Senate.'),
  T('PAK', 'Judiciary', 'The branch of government that interprets laws and delivers justice.'),
  T('PAK', 'Monsoon', 'Seasonal winds that bring heavy summer rain to South Asia.'),
  T('PAK', 'Western disturbances', 'Winter weather systems from the west that bring rain and snow to northern Pakistan.'),
  T('PAK', 'Indus Basin', 'The river system of the Indus and its tributaries that supports most of Pakistan’s agriculture.'),
  T('PAK', 'Karakoram', 'A high mountain range in northern Pakistan that includes K2.'),
  T('PAK', 'Natural hazard', 'A natural event, such as flood or earthquake, that can harm people and property.'),
  T('PAK', 'Mitigation', 'Actions taken beforehand to reduce the harm caused by hazards.'),
  T('PAK', 'CPEC', 'China–Pakistan Economic Corridor — a set of infrastructure and energy projects linking Gwadar to western China.'),
  T('PAK', 'SAARC', 'South Asian Association for Regional Cooperation, founded in 1985.'),
  T('PAK', 'OIC', 'Organisation of Islamic Cooperation — an international body of Muslim-majority states.'),
  T('PAK', 'Remittances', 'Money sent home by citizens working abroad.'),
  T('PAK', 'National integration', 'Bringing diverse groups together into a united nation with shared goals.'),
  // ── Additive vocabulary extension ──
  T('CS', 'Recursion', 'A method in which a function solves a problem by calling itself on a smaller input, with a base case to stop.'),
  T('CS', 'Stack', 'A last-in, first-out structure; the most recently added item is removed first.'),
  T('CS', 'Queue', 'A first-in, first-out structure; the earliest added item is removed first.'),
  T('CS', 'Primary key', 'A field, or combination of fields, that uniquely identifies each record in a database table.'),
  T('CS', 'Foreign key', 'A field that refers to a key in another table, helping represent a relationship between records.'),
  T('CS', 'DNS', 'The Domain Name System translates human-readable domain names into network addresses.'),
  T('CS', 'IP address', 'A numerical network address used to identify an interface or destination on an IP network.'),
  T('PHY', 'Electric field strength', 'Force per unit positive charge at a point: E = F/q; its direction is the force direction on a positive test charge.'),
  T('PHY', 'Electric potential difference', 'Work done per unit charge moving between two points: V = W/Q.'),
  T('PHY', 'Magnetic flux', 'A measure of magnetic field passing through a surface; for a uniform field, Φ = BA cos θ.'),
  T('PHY', 'Doppler effect', 'The observed frequency changes when there is relative motion between a wave source and an observer.'),
  T('MATH', 'Local maximum', 'A function value greater than or equal to nearby values; it may be identified using stationary points and a change in gradient.'),
  T('MATH', 'Definite integral', 'The signed accumulated area of a function between stated limits, evaluated using an antiderivative when appropriate.'),
  T('MATH', 'Stationary point', 'A point on a differentiable curve where the first derivative is zero; it may be a maximum, minimum or stationary inflection.'),
  T('ENG', 'Thesis statement', 'A sentence that states the central claim or controlling idea an essay will develop.'),
  T('ENG', 'Counterargument', 'A reasoned opposing claim considered in order to qualify or strengthen an argument.'),
  T('ENG', 'Inference', 'A conclusion drawn from textual clues and reasoning rather than stated directly.'),
  T('PAK', 'Bicameral legislature', 'A legislature with two chambers; Pakistan’s Parliament has the National Assembly and the Senate.'),
  T('PAK', 'Provincial autonomy', 'The extent to which provinces can make decisions and exercise powers within the constitutional framework.'),
  T('PAK', 'Water scarcity', 'A condition in which available freshwater is insufficient in quantity or quality for people and ecosystems.'),
];
GLOSSARY.push(...X_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t === x.t && y.s === x.s)));

GLOSSARY.push(...X2_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));

// ── Further HSSC-II revision vocabulary ──
const LATER_TERMS: Term[] = [
  T('CS', 'Application programming interface (API)', 'A defined way for software components to request services or exchange data with one another.'),
  T('CS', 'HTTP', 'Hypertext Transfer Protocol, the application-layer protocol used to transfer web resources.'),
  T('CS', 'HTTPS', 'HTTP protected by TLS encryption, helping provide confidentiality and integrity for data exchanged with a website.'),
  T('CS', 'Data validation', 'Checking that input data follows required rules, such as an allowed range, format or required field.'),
  T('CS', 'Database normalisation', 'Organising relational tables to reduce unnecessary duplication and avoid update, insertion and deletion anomalies.'),
  T('CS', 'Database index', 'An auxiliary data structure that can speed up record searches, at the cost of extra storage and update work.'),
  T('PHY', 'Capacitance', 'The charge stored per unit potential difference: C = Q/V; its SI unit is the farad (F).'),
  T('PHY', 'Electrical resistance', 'The opposition a component offers to current; for an ohmic conductor at constant conditions, R = V/I.'),
  T('PHY', 'Electromagnetic induction', 'The production of an induced emf when magnetic flux linkage through a circuit changes.'),
  T('PHY', 'Root-mean-square (RMS) value', 'The effective value of an alternating quantity, equal to the DC value that produces the same heating effect in a resistor.'),
  T('PHY', 'Resonance', 'A strong response in an oscillating system when the driving frequency is close to its natural frequency.'),
  T('PHY', 'Lenz’s law', 'The induced current is directed so that its magnetic effect opposes the change in magnetic flux that produced it.'),
  T('MATH', 'Derivative', 'The instantaneous rate of change of a function with respect to its variable; geometrically, it is the tangent gradient.'),
  T('MATH', 'Integration by parts', 'A method based on ∫u dv = uv − ∫v du, useful for integrating products of functions.'),
  T('MATH', 'Differential equation', 'An equation involving an unknown function and one or more of its derivatives.'),
  T('MATH', 'Binomial theorem', 'A formula for expanding powers of a binomial; for a non-negative integer n, (a+b)^n = Σ C(n,r)a^(n−r)b^r.'),
  T('MATH', 'Conditional probability', 'The probability of event A given that B has occurred: P(A|B) = P(A∩B)/P(B), when P(B)>0.'),
  T('ENG', 'Cohesion', 'The linguistic links between sentences and parts of a text, created by devices such as pronouns and connectives.'),
  T('ENG', 'Coherence', 'The logical flow and unity of ideas that make a text understandable as a whole.'),
  T('ENG', 'Active voice', 'A grammatical construction in which the subject performs the action expressed by the verb.'),
  T('ENG', 'Passive voice', 'A grammatical construction in which the subject receives the action; the agent may be stated or omitted.'),
  T('ENG', 'Metaphor', 'A figure of speech that describes one thing as another to suggest a comparison without using “like” or “as”.'),
  T('ENG', 'Gerund', 'An -ing verb form functioning as a noun (subject, object, or object of a preposition).'),
  T('ENG', 'Participle', 'A verb form (present -ing or past V3) acting as an adjective or forming continuous, perfect, and passive tenses.'),
  T('ENG', 'Infinitive', 'Base form of a verb, either full with “to” or bare without “to” after modals and causative/perception verbs.'),
  T('ENG', 'Subjunctive mood', 'Verb form expressing wishes, hypotheticals, or formal necessity (e.g., “I wish I were there”).'),
  T('ENG', 'Dangling modifier', 'An introductory phrase without a matching grammatical subject in the main clause.'),
  T('ENG', 'Phrasal verb', 'A verb combined with an adverb or preposition creating an idiomatic meaning distinct from the base verb.'),
  T('ENG', 'Finite verb', 'A verb marked for tense, person, and number that forms the predicate of an independent or dependent clause.'),
  T('PAK', 'Federalism', 'A system of government in which constitutional powers are divided between a central government and constituent units.'),
  T('PAK', 'National Finance Commission (NFC) Award', 'A constitutional mechanism for recommending the distribution of specified financial resources between the federation and provinces.'),
  T('PAK', 'Climate adaptation', 'Adjustments in natural or human systems that reduce harm or make use of opportunities arising from actual or expected climate effects.'),
  T('PAK', 'Urbanisation', 'The growth in the proportion of a population living in urban areas, often accompanied by expansion of towns and cities.'),
  T('PAK', 'Literacy rate', 'The proportion of people in a defined age group who meet a stated standard of reading and writing ability.'),
];
import { X5_GLOSSARY } from '../expansions/contentPack5';
import { SCALE25_GLOSSARY } from '../expansions/expansion25Meta';
import { X7_GLOSSARY } from '../expansions/expansionAllSections2';
import { X8_GLOSSARY } from '../expansions/expansionAllSections3';
import { X9_GLOSSARY } from '../expansions/expansionAllSections4';
import { X10_GLOSSARY } from '../expansions/expansionAllSections5';
import { X11_GLOSSARY } from '../expansions/expansionAllSections6';
import { X12_GLOSSARY } from '../expansions/expansionAllSections7';
import { X13_GLOSSARY } from '../expansions/expansionAllSections8';
import { X14_GLOSSARY } from '../expansions/expansionAllSections9';
import { X15_GLOSSARY } from '../expansions/expansionAllSections10';
import { X16_GLOSSARY } from '../expansions/expansionV1151RichData';
import { X18_GLOSSARY } from '../expansions/expansionV1153RichData';

GLOSSARY.push(...LATER_TERMS.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X5_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...SCALE25_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X7_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X8_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X9_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X10_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X11_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X12_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X13_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X14_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X15_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X16_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
GLOSSARY.push(...X18_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));

// Remove legacy/Class 6-11 glossary entries outside the Class 12 ICS NBF syllabus.
{
  const DROP_GLOSSARY: Record<string, RegExp> = {
    CS: /(?:c\+\+|ms[\s-]?access|turbo c|stdio\.h)/i,
    PHY: /\b(potentiometer|wheatstone|ohmic|ohm.?s law|convex lens|concave mirror|total internal reflection|young.?s modulus|transistor|rectifier|op-amp|torque|moment of inertia)\b/i,
    MATH: /\b(determinant|matrix|matrices|vector|dot product|cross product|probability|permutation|combination|binomial|arithmetic progression|geometric progression)\b/i,
  };
  for (let i = GLOSSARY.length - 1; i >= 0; i--) {
    const g = GLOSSARY[i];
    if (DROP_GLOSSARY[g.s]?.test(`${g.t} ${g.d}`)) {
      GLOSSARY.splice(i, 1);
    }
  }
}

// Wave 19 glossary terms are added after the legacy-class filter so that
// intentionally chosen HSSC-II terms remain available for revision.
import { X19_GLOSSARY } from '../expansions/expansionV1154Nexus';
GLOSSARY.push(...X19_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
import { X20_GLOSSARY } from '../expansions/expansionV1160Atlas';
GLOSSARY.push(...X20_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));
import { X21_GLOSSARY } from '../expansions/expansionV1161StudyPack';
GLOSSARY.push(...X21_GLOSSARY.filter(x => !GLOSSARY.some(y => y.t.toLowerCase() === x.t.toLowerCase() && y.s === x.s)));

