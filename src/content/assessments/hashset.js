export default {
  topicId: 'hashset',
  title: 'HashSet mastery assessment',
  intro: 'Questions and one unseen problem. Hints and solutions stay hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'hs-a1',
      dimension: 'concept',
      prompt: 'What does this print?',
      code: `Set<Integer> s = new HashSet<>();
s.add(3); s.add(3); s.add(4);
boolean r = s.remove(3);
System.out.println(s.size() + " " + r + " " + s.add(4));`,
      options: [
        { text: '`1 true false`', correct: true, feedback: '{3,4} → remove 3 → {4}; adding 4 again returns false.' },
        { text: '`2 true false`', feedback: 'The duplicate 3 was never stored, and remove(3) removed it.' },
        { text: '`1 true true`', feedback: '4 is already present, so add returns false.' },
        { text: '`2 false true`', feedback: '3 was present, so remove returns true.' },
      ],
    },
    {
      id: 'hs-a2',
      dimension: 'concept',
      prompt: 'Which statement is true?',
      options: [
        { text: 'A HashSet is implemented with a HashMap whose keys are the elements.', correct: true, feedback: 'Correct.' },
        { text: 'HashSet keeps elements sorted.', feedback: 'That is TreeSet.' },
        { text: 'HashSet.contains is O(n).', feedback: 'It is O(1) on average.' },
        { text: 'A HashSet can hold the same element twice if added twice.', feedback: 'Sets reject duplicates.' },
      ],
    },
    {
      id: 'hs-a3',
      dimension: 'pattern',
      prompt: '"Given a list of user IDs from two days, return the IDs active on both days." Which pattern?',
      options: [
        { text: 'Set intersection (build a set from one day, probe with the other).', correct: true, feedback: 'Yes.' },
        { text: 'Prefix sums.', feedback: 'Nothing to sum.' },
        { text: 'Binary search on the answer.', feedback: 'There is no monotonic numeric answer.' },
        { text: 'Two pointers on the unsorted lists.', feedback: 'Two pointers need sorted lists.' },
      ],
    },
    {
      id: 'hs-a4',
      dimension: 'pattern',
      prompt: '"Repeatedly apply f(x) to a starting value; report whether it ever returns to a previous value." Which pattern?',
      options: [
        { text: 'Cycle detection: store seen values in a HashSet (or use fast/slow pointers).', correct: true, feedback: 'Yes, like Happy Number.' },
        { text: 'Frequency counting of digits.', feedback: 'Counting digits does not detect repetition of states.' },
        { text: 'Sorting.', feedback: 'The sequence is generated on the fly.' },
        { text: 'Bitmask enumeration.', feedback: 'There is no subset to enumerate.' },
      ],
    },
    {
      id: 'hs-a5',
      dimension: 'complexity',
      prompt: 'Longest Consecutive Sequence with the "only count from run starts" trick. Why is it O(n) despite the inner while loop?',
      options: [
        { text: 'Each element is visited by at most one run count, so all inner loops together do O(n) work.', correct: true, feedback: 'Correct: amortised analysis.' },
        { text: 'The inner loop runs at most 10 times.', feedback: 'Runs can be long.' },
        { text: 'Hash lookups are O(1), which makes nested loops O(n).', feedback: 'O(1) lookups alone would still allow O(n²) total iterations.' },
        { text: 'It is actually O(n²).', feedback: 'Only starts trigger counting, which makes it O(n).' },
      ],
    },
    {
      id: 'hs-a6',
      dimension: 'complexity',
      prompt: 'Replacing `list.contains(x)` with `set.contains(x)` inside a loop over n elements changes the total time from…',
      options: [
        { text: 'O(n²) to O(n)', correct: true, feedback: 'Each check goes from O(n) to O(1) average.' },
        { text: 'O(n) to O(log n)', feedback: 'The loop itself is still O(n).' },
        { text: 'O(n log n) to O(n)', feedback: 'list.contains is linear, not logarithmic.' },
        { text: 'No change', feedback: 'The per-check cost changes dramatically.' },
      ],
    },
    {
      id: 'hs-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'You use XOR to "find the duplicate". On which inputs does it give a wrong answer? Select all.',
      options: [
        { text: '`[1, 2, 2, 2]` (a value appears three times)', correct: true, feedback: 'Three copies do not cancel like two.' },
        { text: '`[5, 9, 9]` (values not from 1..n−1)', correct: true, feedback: 'XOR with 1..n−1 assumes exactly those values are present.' },
        { text: '`[1, 3, 2, 2]` (1..3 plus one extra 2)', feedback: 'This matches the guarantee, so XOR works.' },
        { text: '`[1, 1]`', feedback: 'Also matches the guarantee (n = 2).' },
      ],
    },
    {
      id: 'hs-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which inputs must a "Valid Permutation of 1..n" check reject? Select all.',
      options: [
        { text: '`[0, 1, 2]` (contains 0)', correct: true, feedback: '0 is outside 1..n.' },
        { text: '`[1, 1, 3]` (duplicate)', correct: true, feedback: '2 is missing.' },
        { text: '`[2, 3, 4]` (shifted range)', correct: true, feedback: '1 is missing and 4 > n.' },
        { text: '`[3, 1, 2]`', feedback: 'This is a valid permutation.' },
      ],
    },
  ],
  implementation: { problemId: 'is-permutation', note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.' },
  explain: {
    prompt: 'Explain **why** your Valid Permutation check is correct.',
    keyIdeas: [
      { idea: 'Rejects values outside 1..n', keywords: ['range', 'outside', '< 1', '> n', 'bounds'] },
      { idea: 'Rejects duplicates via a set', keywords: ['duplicate', 'seen', 'set', 'add'] },
      { idea: 'n distinct in-range values cover 1..n (pigeonhole)', keywords: ['pigeonhole', 'distinct', 'cover', 'all'] },
      { idea: 'O(n) time', keywords: ['o(n)', 'linear'] },
    ],
    model:
      'Every value must lie in 1..n and none may repeat, which I check with a range test and a HashSet. If n values are distinct and all in 1..n, they must be exactly 1..n because there are only n possible values (pigeonhole). Each element is processed once: O(n) time and O(n) space.',
  },
};
