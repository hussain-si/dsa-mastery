export default {
  topicId: 'arrays',
  title: 'Arrays mastery assessment',
  intro: 'Questions and one problem you have not practised. Work without the lesson; hints and solutions stay hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'arr-a1',
      dimension: 'concept',
      prompt: 'What does this print?',
      code: `int[] a = {1, 2, 3};
int[] b = a;
b = new int[] {7, 8, 9};
b[0] = 5;
System.out.println(a[0] + " " + b[0]);`,
      options: [
        { text: '`1 5`', correct: true, feedback: 'b first aliases a, but is then re-pointed to a new array; changing b no longer affects a.' },
        { text: '`5 5`', feedback: 'After `b = new int[] {…}`, b refers to a different array.' },
        { text: '`7 5`', feedback: 'a is never modified.' },
        { text: '`1 7`', feedback: '`b[0] = 5` overwrote 7.' },
      ],
    },
    {
      id: 'arr-a2',
      dimension: 'concept',
      prompt: 'Why is inserting a value at index 0 of an array of n elements O(n)?',
      options: [
        { text: 'Every existing element must shift one position to the right (and a full array must be copied into a larger one).', correct: true, feedback: 'Correct. Arrays are contiguous; there is no gap to insert into.' },
        { text: 'Java must search for index 0 first.', feedback: 'Index access is O(1); no search is needed.' },
        { text: 'Because arrays are sorted automatically.', feedback: 'Arrays are not sorted automatically.' },
        { text: 'It is O(1).', feedback: 'Writing to index 0 is O(1), but inserting (keeping all elements) is not.' },
      ],
    },
    {
      id: 'arr-a3',
      dimension: 'pattern',
      prompt: '"Return true if the array is sorted in non-decreasing order." Which pattern applies?',
      options: [
        { text: 'One pass comparing each element with the previous one.', correct: true, feedback: 'Yes: a single violation a[i] < a[i−1] answers false.' },
        { text: 'Prefix sums.', feedback: 'No sums are needed.' },
        { text: 'Sort a copy and compare.', feedback: 'Works but O(n log n) when O(n) suffices.' },
        { text: 'Write pointer.', feedback: 'Nothing is being filtered.' },
      ],
    },
    {
      id: 'arr-a4',
      dimension: 'pattern',
      prompt: '"Many queries ask for the sum of nums[l..r]." What do you precompute?',
      options: [
        { text: 'A prefix-sum array.', correct: true, feedback: 'Each query becomes prefix[r] − prefix[l−1].' },
        { text: 'A sorted copy.', feedback: 'Sorting destroys positions.' },
        { text: 'The maximum element.', feedback: 'Not enough to answer range sums.' },
        { text: 'A HashSet of values.', feedback: 'Sets lose order and counts.' },
      ],
    },
    {
      id: 'arr-a5',
      dimension: 'complexity',
      prompt: 'Time complexity?',
      code: `for (int i = 0; i < n; i++)
    for (int j = 0; j < 10; j++)
        total += a[i] * j;`,
      options: [
        { text: 'O(n)', correct: true, feedback: 'The inner loop runs a constant 10 times, so 10n = O(n).' },
        { text: 'O(n²)', feedback: 'The inner loop does not depend on n.' },
        { text: 'O(10ⁿ)', feedback: 'Nested loops multiply iteration counts: n × 10.' },
        { text: 'O(log n)', feedback: 'Nothing is halved.' },
      ],
    },
    {
      id: 'arr-a6',
      dimension: 'complexity',
      prompt: 'Rotating an array by k with the "three reversals" method: what extra space does it use?',
      options: [
        { text: 'O(1)', correct: true, feedback: 'Only a temporary variable for swaps.' },
        { text: 'O(k)', feedback: 'No buffer of size k is allocated.' },
        { text: 'O(n)', feedback: 'That is the extra-array method.' },
        { text: 'O(log n)', feedback: 'There is no recursion.' },
      ],
    },
    {
      id: 'arr-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'This max function starts with `int best = 0;` and loops over all elements. Select every input where it returns the wrong answer.',
      options: [
        { text: '`[-5, -2, -9]`', correct: true, feedback: 'It returns 0, which is not in the array; the answer is −2.' },
        { text: '`[3, 7, 1]`', feedback: 'Positive values work.' },
        { text: '`[-1]`', correct: true, feedback: 'Returns 0 instead of −1.' },
        { text: '`[0, 0]`', feedback: '0 is correct here.' },
      ],
    },
    {
      id: 'arr-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which inputs should you always test for an in-place array algorithm such as Move Zeroes? Select all.',
      options: [
        { text: 'A single element', correct: true, feedback: 'Boundary case for loop bounds.' },
        { text: 'All elements equal to the special value (all zeros)', correct: true, feedback: 'Write pointer never advances.' },
        { text: 'No special values at all', correct: true, feedback: 'Every element is kept; the tail fill must do nothing harmful.' },
        { text: 'An array whose length is a prime number', feedback: 'Primality of the length is irrelevant.' },
      ],
    },
  ],
  implementation: { problemId: 'pivot-index', note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.' },
  explain: {
    prompt: 'Explain **why** your Pivot Index solution is correct and what its complexity is.',
    keyIdeas: [
      { idea: 'Total sum computed once', keywords: ['total'] },
      { idea: 'Running left sum', keywords: ['left sum', 'running', 'prefix', 'leftsum'] },
      { idea: 'Right = total − left − current', keywords: ['total - left', 'right', 'subtract'] },
      { idea: 'Leftmost index returned (scan left to right)', keywords: ['leftmost', 'first'] },
      { idea: 'O(n) time, O(1) space', keywords: ['o(n)', 'linear', 'o(1)'] },
    ],
    model:
      'I compute the total once. Scanning left to right, I keep the sum of elements before i. The right side is total − left − nums[i], so I can test each index in O(1) and return the first match, which is the leftmost pivot. One pass after the total: O(n) time and O(1) extra space.',
  },
};
