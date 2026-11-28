import { m, type BankEntry } from './studyBankA';

export const BANK_C: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which flowchart symbol most commonly represents a decision?', ['Rectangle', 'Diamond', 'Terminator oval', 'Parallelogram'], 1, 'A diamond marks a decision or condition with branches such as Yes/No.'),
      m('What does len([2, 4, 6]) return in Python?', ['2', '3', '6', '12'], 1, 'The list contains three elements, so len returns 3.'),
      m('Why should a password-verification system store a salted password hash instead of a plain-text password?', ['A hash makes every password shorter', 'The salt helps resist precomputed attacks without storing the password itself', 'A hash lets staff recover the original password', 'The salt replaces the need for access control'], 1, 'A password hash is designed to be checked without retaining the original secret; a unique salt makes precomputed hash tables less useful.'),
      m('Which example is two-factor authentication?', ['Password plus a second password', 'Password plus a one-time code from an authenticator app', 'Username plus password', 'Two security questions'], 1, 'The password is something you know; the authenticator code is a separate possession factor.'),
      m('A program scans each item in a list once. If the list has n items, what is the loop’s usual time complexity?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'One constant-time visit per item gives linear time, O(n).'),
      m('What is HTML primarily used for on a web page?', ['Styling colors and spacing', 'Describing document structure and meaning', 'Encrypting network traffic', 'Storing relational tables'], 1, 'HTML marks up page structure; CSS is used for visual presentation.'),
    ],
    shortQ: [],
    longQ: [],
  },
  physics: {
    mcqs: [
      m('A body starts from rest and accelerates uniformly at 2 m s⁻² for 3 s. What is its final speed?', ['2 m s⁻¹', '3 m s⁻¹', '6 m s⁻¹', '9 m s⁻¹'], 2, 'Use v = u + at: 0 + (2)(3) = 6 m s⁻¹.'),
      m('A 12 V potential difference is applied across a 4 Ω resistor. What current flows?', ['0.33 A', '3 A', '8 A', '48 A'], 1, 'Ohm’s law gives I = V/R = 12/4 = 3 A.'),
      m('A wave has a period of 0.25 s. What is its frequency?', ['0.25 Hz', '2 Hz', '4 Hz', '25 Hz'], 2, 'Frequency is the reciprocal of period: f = 1/T = 1/0.25 = 4 Hz.'),
      m('Two capacitors are connected in parallel. How is their equivalent capacitance found?', ['Add their capacitances', 'Take the reciprocal of their sum', 'Use only the smaller capacitance', 'Subtract the smaller from the larger'], 0, 'For parallel capacitors, each has the same potential difference and Cₑq = C₁ + C₂.'),
      m('In the photoelectric effect, what happens when the light frequency is below the metal’s threshold frequency?', ['Electrons are emitted after enough time', 'No photoelectrons are emitted, regardless of intensity', 'The work function becomes zero', 'The emitted electrons gain more energy as intensity rises'], 1, 'Below threshold, each photon has insufficient energy to release an electron.'),
      m('Which statement about work in mechanics is correct?', ['Work is a vector measured in newtons', 'Work is a scalar measured in joules', 'Work is always positive', 'Work is measured in watts'], 1, 'Work is a scalar; one joule equals one newton-metre.'),
    ],
    shortQ: [],
    longQ: [],
  },
  math: {
    mcqs: [
      m('If f(x) = x³, what is f′(2)?', ['6', '8', '12', '16'], 2, 'Differentiate to get f′(x) = 3x²; at x = 2 this is 12.'),
      m('Solve 2x + 5 = 17.', ['5', '6', '11', '12'], 1, 'Subtract 5 to get 2x = 12, then divide by 2.'),
      m('Which identity is true for every real angle θ?', ['sin θ + cos θ = 1', 'sin² θ + cos² θ = 1', 'tan θ = sin θ + cos θ', 'sin² θ − cos² θ = 1'], 1, 'The Pythagorean identity is sin² θ + cos² θ = 1.'),
      m('What is ∫2x dx?', ['2 + C', 'x + C', 'x² + C', '2x² + C'], 2, 'The antiderivative of 2x is x²; an indefinite integral includes +C.'),
      m('What is the slope of the line through (1, 2) and (3, 6)?', ['1', '2', '3', '4'], 1, 'Slope = (6 − 2)/(3 − 1) = 4/2 = 2.'),
      m('A fair six-sided die is rolled once. What is the probability of getting an even number?', ['1/6', '1/3', '1/2', '2/3'], 2, 'Three of the six equally likely outcomes—2, 4, and 6—are even.'),
    ],
    shortQ: [],
    longQ: [],
  },
};
