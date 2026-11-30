export default {
  topicId: 'binary-search',
  title: 'Binary Search mastery assessment',
  intro: 'Questions and one unseen "binary search on the answer" problem. Hints and solutions stay hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'bs-a1',
      dimension: 'concept',
      prompt: 'Searching for 9 in `[1, 3, 5, 7, 9, 11, 13]` with the closed template. Which indexes are compared, in order?',
      options: [
        { text: '3, 5, 4', correct: true, feedback: 'mid = 3 (7 < 9) → lo = 4; mid = 5 (11 > 9) → hi = 4; mid = 4 (9) found.' },
        { text: '3, 4', feedback: 'After lo = 4, hi = 6, mid = 5 is checked first.' },
        { text: '0, 1, 2, 3, 4', feedback: 'That is a linear scan.' },
        { text: '3, 5, 6, 4', feedback: '11 > 9 moves hi down, so index 6 is never checked.' },
      ],
    },
    {
      id: 'bs-a2',
      dimension: 'concept',
      prompt: 'Why must binary search data be sorted (or monotonic)?',
      options: [
        { text: 'So that comparing with the middle tells us which half cannot contain the target.', correct: true, feedback: 'Exactly.' },
        { text: 'Because Java requires sorted arrays for indexing.', feedback: 'Indexing works on any array.' },
        { text: 'To make the middle element the median.', feedback: 'That is a side effect, not the reason.' },
        { text: 'It does not need to be sorted.', feedback: 'Without order, discarding a half is unjustified.' },
      ],
    },
    {
      id: 'bs-a3',
      dimension: 'pattern',
      prompt: '"Find the minimum ship capacity to deliver packages (in order) within D days." Which approach?',
      options: [
        { text: 'Binary search on capacity with a greedy feasibility check.', correct: true, feedback: 'Feasibility is monotonic in capacity.' },
        { text: 'Sort packages and take the largest D.', feedback: 'Order must be preserved and the question is about capacity.' },
        { text: 'Two pointers.', feedback: 'There is no pairing.' },
        { text: 'HashMap counts.', feedback: 'Nothing to count.' },
      ],
    },
    {
      id: 'bs-a4',
      dimension: 'pattern',
      prompt: '"Count how many times x appears in a sorted array of 10⁶ elements, many queries." Which approach?',
      options: [
        { text: 'upperBound(x) − lowerBound(x) per query.', correct: true, feedback: 'Two O(log n) boundary searches.' },
        { text: 'Linear scan per query.', feedback: 'O(n) per query is too slow.' },
        { text: 'Arrays.binarySearch and return 1 if found.', feedback: 'That ignores duplicates.' },
        { text: 'Sort again for each query.', feedback: 'The array is already sorted.' },
      ],
    },
    {
      id: 'bs-a5',
      dimension: 'complexity',
      prompt: 'Binary search on the answer over the range [1, 10⁹] with an O(n) check. Total time?',
      options: [
        { text: 'O(n log 10⁹) ≈ 30n', correct: true, feedback: 'About 30 checks of O(n) each.' },
        { text: 'O(10⁹ · n)', feedback: 'That is trying every value.' },
        { text: 'O(log n)', feedback: 'Each check costs O(n).' },
        { text: 'O(n²)', feedback: 'The number of checks depends on the value range, not on n.' },
      ],
    },
    {
      id: 'bs-a6',
      dimension: 'complexity',
      prompt: 'Recursive binary search: extra space?',
      options: [
        { text: 'O(log n) for the call stack', correct: true, feedback: 'One frame per halving.' },
        { text: 'O(1)', feedback: 'That is the iterative version.' },
        { text: 'O(n)', feedback: 'Depth is logarithmic.' },
        { text: 'O(n log n)', feedback: 'No.' },
      ],
    },
    {
      id: 'bs-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'Which inputs break a "last value with ok(mid)" search that uses `mid = lo + (hi - lo) / 2` and `lo = mid` on success? Select all.',
      options: [
        { text: 'lo = 4, hi = 5 with ok(4) true', correct: true, feedback: 'mid = 4 → lo = 4 again: infinite loop. Round mid up.' },
        { text: 'lo = 0, hi = 1 with ok(0) true', correct: true, feedback: 'Same problem: mid = 0, lo stays 0.' },
        { text: 'lo = 0, hi = 10 with ok(5) false', feedback: 'hi = mid − 1 shrinks the range; no loop here.' },
        { text: 'lo = hi = 3', feedback: 'The loop does not run.' },
      ],
    },
    {
      id: 'bs-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which cases must a "search insert position" solution handle? Select all.',
      options: [
        { text: 'Target smaller than every element (answer 0)', correct: true, feedback: 'Left boundary.' },
        { text: 'Target larger than every element (answer n)', correct: true, feedback: 'Requires hi = n in the half-open template.' },
        { text: 'Single-element array', correct: true, feedback: 'Smallest non-empty input.' },
        { text: 'Arrays with an even length only', feedback: 'Both parities must work, but parity is not a special case.' },
      ],
    },
  ],
  implementation: { problemId: 'smallest-divisor', note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.' },
  explain: {
    prompt: 'Explain **why** binary search is valid for Smallest Divisor and why your bounds are correct.',
    keyIdeas: [
      { idea: 'Sum decreases as d increases (monotonic)', keywords: ['monotonic', 'decrease', 'non-increasing', 'larger d'] },
      { idea: 'Search range 1..max(nums)', keywords: ['max', '1 to', 'range', 'bound'] },
      { idea: 'First d where the check passes', keywords: ['first', 'smallest', 'minimum', 'hi = mid'] },
      { idea: 'Ceiling division', keywords: ['ceil', 'round up', '+ d - 1'] },
      { idea: 'O(n log max)', keywords: ['log'] },
    ],
    model:
      'Each ceil(x/d) only shrinks as d grows, so the total is non-increasing in d: once a divisor works, every larger one works. That monotonicity lets me binary search d over [1, max(nums)]; max always works because every term becomes 1 and n ≤ threshold. I keep mid when it works (hi = mid) and otherwise move lo = mid + 1, ending at the smallest valid d. Each check is O(n), so the total is O(n log max).',
  },
};
