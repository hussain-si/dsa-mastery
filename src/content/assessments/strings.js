export default {
  topicId: 'strings',
  title: 'Strings mastery assessment',
  intro: 'Questions and one problem you have not practised. Hints and solutions stay hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'str-a1',
      dimension: 'concept',
      prompt: 'What does this print?',
      code: `String s = "hello";
String t = s.replace('l', 'L');
System.out.println(s + " " + t + " " + s.substring(1, 3));`,
      options: [
        { text: '`hello heLLo el`', correct: true, feedback: 'replace returns a new String; s is unchanged; substring(1, 3) is "el".' },
        { text: '`heLLo heLLo el`', feedback: 'Strings are immutable: s still refers to "hello".' },
        { text: '`hello heLlo el`', feedback: '`replace(char, char)` replaces every occurrence.' },
        { text: '`hello heLLo ell`', feedback: 'substring excludes the end index.' },
      ],
    },
    {
      id: 'str-a2',
      dimension: 'concept',
      prompt: "What is printed by `System.out.println((char) ('a' + 25));` ?",
      options: [
        { text: '`z`', correct: true, feedback: "'a' + 25 is the code of 'z'." },
        { text: '`122`', feedback: 'Without the cast it would print 122; the cast turns it back into a char.' },
        { text: '`a25`', feedback: 'Adding to a char is numeric, not concatenation.' },
        { text: '`y`', feedback: "'a' + 24 would be 'y'." },
      ],
    },
    {
      id: 'str-a3',
      dimension: 'pattern',
      prompt: '"Can the letters of `note` be taken from `magazine`, each letter used at most once?" Which pattern?',
      options: [
        { text: 'int[26] counts from magazine, then spend them for note.', correct: true, feedback: 'Frequency counting with "spending".' },
        { text: 'Two pointers from both ends.', feedback: 'Order does not matter here.' },
        { text: '`magazine.contains(note)`', feedback: 'That checks for a contiguous substring.' },
        { text: 'Sort both and check equality.', feedback: 'magazine may contain extra letters.' },
      ],
    },
    {
      id: 'str-a4',
      dimension: 'pattern',
      prompt: '"Check whether a string is a rotation of another (e.g. waterbottle → erbottlewat)." Which observation solves it?',
      options: [
        { text: 'Same length, and t appears inside s + s.', correct: true, feedback: 'Every rotation of s is a substring of s + s.' },
        { text: 'They are anagrams.', feedback: 'Anagrams are not necessarily rotations ("abc" vs "acb").' },
        { text: 'Reverse one and compare.', feedback: 'Rotation is not reversal.' },
        { text: 'Compare character counts with int[26].', feedback: 'Counts ignore order.' },
      ],
    },
    {
      id: 'str-a5',
      dimension: 'complexity',
      prompt: 'Building a string of n characters with `s += c` inside a loop costs…',
      options: [
        { text: 'O(n²) total, because each += copies the whole string so far', correct: true, feedback: 'Correct; use StringBuilder for O(n).' },
        { text: 'O(n)', feedback: 'That is the StringBuilder cost.' },
        { text: 'O(n log n)', feedback: 'There is no halving or sorting.' },
        { text: 'O(1) per step, so O(n) total', feedback: 'Strings are immutable; each step copies.' },
      ],
    },
    {
      id: 'str-a6',
      dimension: 'complexity',
      prompt: 'Valid Anagram with an int[26] counter on strings of length n: time and extra space?',
      options: [
        { text: 'O(n) time, O(1) space', correct: true, feedback: 'The counter size is fixed (26).' },
        { text: 'O(n log n) time, O(n) space', feedback: 'That is the sorting method.' },
        { text: 'O(n) time, O(n) space', feedback: 'The array does not grow with n.' },
        { text: 'O(n²) time, O(1) space', feedback: 'Each character is processed once.' },
      ],
    },
    {
      id: 'str-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'A word-splitting function uses `s.split(" ")`. Which inputs produce empty strings in the result? Select all.',
      options: [
        { text: '`"a  b"` (two spaces)', correct: true, feedback: 'An empty string appears between the two spaces.' },
        { text: '`" a b"` (leading space)', correct: true, feedback: 'The first element is empty.' },
        { text: '`"a b"`', feedback: 'Single spaces split cleanly.' },
        { text: '`"ab"`', feedback: 'No separator, one word.' },
      ],
    },
    {
      id: 'str-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which inputs should a palindrome checker that ignores punctuation and case be tested with? Select all.',
      options: [
        { text: 'A string with only punctuation, like `".,!"`', correct: true, feedback: 'After cleaning it is empty, which counts as a palindrome.' },
        { text: 'Mixed case, like `"Aba"`', correct: true, feedback: 'Checks case-insensitivity.' },
        { text: 'Digits, like `"1a1"`', correct: true, feedback: 'Digits are alphanumeric and must be compared.' },
        { text: 'A string longer than 10⁶ characters', feedback: 'Size tests performance, not a special logical edge case.' },
      ],
    },
  ],
  implementation: { problemId: 'find-the-difference', note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.' },
  explain: {
    prompt: 'Explain **why** your solution finds the added letter and why no letter is mis-counted.',
    keyIdeas: [
      { idea: 'Shared letters cancel (count, sum or XOR)', keywords: ['cancel', 'count', 'xor', 'sum'] },
      { idea: 'Only the extra letter remains', keywords: ['extra', 'added', 'remain', 'left over', 'leftover'] },
      { idea: 'Character arithmetic / int[26]', keywords: ["- 'a'", 'int[26]', 'char code', 'ascii'] },
      { idea: 'Linear time', keywords: ['o(n)', 'linear', 'one pass'] },
    ],
    model:
      'Every letter of s also appears in t, so their contributions cancel: counting s up and t down leaves exactly one letter at −1 (or, equivalently, XOR or sum differences leave only the extra letter). Each character is processed once, so the solution is O(n) time and O(1) extra space.',
  },
};
