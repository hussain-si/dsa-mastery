export default {
  topicId: 'bit-manipulation',
  title: 'Bit Manipulation mastery assessment',
  intro: 'Questions and one unseen problem. Hints and solutions stay hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'bit-a1',
      dimension: 'concept',
      prompt: 'What is `13 & 6`, `13 | 6` and `13 ^ 6`? (13 = 1101, 6 = 0110)',
      options: [
        { text: '4, 15, 11', correct: true, feedback: '0100, 1111, 1011.' },
        { text: '4, 15, 19', feedback: 'XOR is not addition: 1101 ^ 0110 = 1011 = 11.' },
        { text: '6, 13, 11', feedback: 'Apply the rules column by column.' },
        { text: '0, 15, 15', feedback: 'Bit 2 is set in both, so AND has a 1 there: 0100 = 4.' },
      ],
    },
    {
      id: 'bit-a2',
      dimension: 'concept',
      prompt: 'What is `-1 >>> 31` in Java?',
      options: [
        { text: '1', correct: true, feedback: '−1 is 32 ones; shifting right 31 with zeros leaves one 1.' },
        { text: '-1', feedback: 'That is `-1 >> 31` (sign-extending shift).' },
        { text: '0', feedback: 'The top bit (1) lands at position 0.' },
        { text: '2147483647', feedback: 'That is `-1 >>> 1`.' },
      ],
    },
    {
      id: 'bit-a3',
      dimension: 'pattern',
      prompt: '"Check whether a lowercase word has all distinct letters, using O(1) space." Which approach?',
      options: [
        { text: 'An int bitmask: for each letter, test bit (c − \'a\'), then set it.', correct: true, feedback: '26 letters fit in one int.' },
        { text: 'XOR all letters and check for 0.', feedback: 'XOR does not detect repeats reliably.' },
        { text: 'n & (n − 1) on the word length.', feedback: 'That tests powers of two.' },
        { text: 'Sort with two pointers.', feedback: 'Possible, but not O(1) space with Java strings.' },
      ],
    },
    {
      id: 'bit-a4',
      dimension: 'pattern',
      prompt: '"Every number appears twice except two numbers that appear once. Find both." What is the key first step?',
      options: [
        { text: 'XOR everything to get a ^ b, then split numbers by any set bit of that result.', correct: true, feedback: 'The set bit separates a and b into different groups; XOR each group.' },
        { text: 'XOR everything; the result is both numbers.', feedback: 'You get a ^ b, not a and b separately.' },
        { text: 'Count bits modulo 3.', feedback: 'That is for "three times" problems.' },
        { text: 'Sort and binary search.', feedback: 'Works but misses the O(1)-space bit insight.' },
      ],
    },
    {
      id: 'bit-a5',
      dimension: 'complexity',
      prompt: 'Generating all subsets of n items with bitmasks costs…',
      options: [
        { text: 'O(n · 2ⁿ)', correct: true, feedback: '2ⁿ masks, each decoded in O(n).' },
        { text: 'O(2ⁿ)', feedback: 'Decoding each mask also costs O(n).' },
        { text: 'O(n²)', feedback: 'The number of subsets is exponential.' },
        { text: 'O(n log n)', feedback: 'No.' },
      ],
    },
    {
      id: 'bit-a6',
      dimension: 'complexity',
      prompt: "Kernighan's bit count `while (n != 0) { n &= n - 1; count++; }` runs how many iterations?",
      options: [
        { text: 'As many as the number of 1-bits in n (at most 32)', correct: true, feedback: 'Each iteration clears one 1-bit.' },
        { text: 'Always 32', feedback: 'That is the shift-and-check method.' },
        { text: 'log₂ n', feedback: 'It depends on set bits, not magnitude.' },
        { text: 'n', feedback: 'Far fewer.' },
      ],
    },
    {
      id: 'bit-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'Which values make `(n & (n - 1)) == 0` (without `n > 0`) wrongly report a power of two? Select all.',
      options: [
        { text: '0', correct: true, feedback: '0 & −1 = 0.' },
        { text: 'Integer.MIN_VALUE', correct: true, feedback: 'It has a single 1-bit (bit 31) but is negative.' },
        { text: '1', feedback: '1 is 2⁰, a power of two.' },
        { text: '6', feedback: '6 & 5 = 4 ≠ 0, correctly rejected.' },
      ],
    },
    {
      id: 'bit-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which pitfalls are real in Java bit manipulation? Select all.',
      options: [
        { text: '`1 << 32` equals 1, not 2³²', correct: true, feedback: 'int shift distances are taken mod 32; use `1L << 32`.' },
        { text: '`n & 1 == 0` does not compile', correct: true, feedback: '`==` binds tighter than `&`.' },
        { text: '`while (n != 0) n >>= 1;` loops forever for negative n', correct: true, feedback: 'Sign extension keeps n at −1. Use `>>>`.' },
        { text: '`^` means exponentiation in Java', feedback: '`^` is XOR; use Math.pow for powers.' },
      ],
    },
  ],
  implementation: { problemId: 'hamming-distance', note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.' },
  explain: {
    prompt: 'Explain **why** your Hamming Distance solution is correct.',
    keyIdeas: [
      { idea: 'XOR marks differing bits', keywords: ['xor', '^', 'differ'] },
      { idea: 'Count the 1-bits', keywords: ['count', 'bitcount', 'set bits', '1-bits', 'ones'] },
      { idea: 'n & (n − 1) or shifting', keywords: ['n - 1', 'n-1', 'shift', '>>'] },
      { idea: 'Constant time (≤ 32 steps)', keywords: ['o(1)', '32', 'constant'] },
    ],
    model:
      'XOR produces a 1 exactly in the positions where x and y have different bits, so the Hamming distance is the number of 1-bits in x ^ y. I count them with n & (n − 1), which removes one set bit per iteration, so the loop runs at most 32 times: O(1) time and space.',
  },
};
