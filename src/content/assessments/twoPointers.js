export default {
  topicId: 'two-pointers',
  title: 'Two Pointers mastery assessment',
  intro: 'Questions and one unseen problem. Hints and solutions stay hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'tp-a1',
      dimension: 'concept',
      prompt: 'What does this print?',
      code: `int[] a = {1, 2, 2, 5, 5, 5, 9};
int slow = 1;
for (int fast = 1; fast < a.length; fast++)
    if (a[fast] != a[slow - 1]) a[slow++] = a[fast];
System.out.println(slow);`,
      options: [
        { text: '`4`', correct: true, feedback: 'Unique values 1, 2, 5, 9.' },
        { text: '`7`', feedback: 'slow only advances on new values.' },
        { text: '`3`', feedback: 'Count the distinct values again: 1, 2, 5, 9.' },
        { text: '`5`', feedback: 'Duplicates of 5 are skipped.' },
      ],
    },
    {
      id: 'tp-a2',
      dimension: 'concept',
      prompt: 'In the sorted pair-sum search, the current sum is **too large**. Which statement justifies `right--`?',
      options: [
        { text: 'a[left] is the smallest remaining value, so a[right] is too big with every remaining partner.', correct: true, feedback: 'Correct.' },
        { text: 'a[right] has already been checked.', feedback: 'Checked once with one partner only.' },
        { text: 'Moving left would also work.', feedback: 'Increasing left makes the sum larger.' },
        { text: 'The right pointer always moves on even steps.', feedback: 'Moves depend on the sum.' },
      ],
    },
    {
      id: 'tp-a3',
      dimension: 'pattern',
      prompt: '"Merge two sorted arrays into one sorted array." Which pattern?',
      options: [
        { text: 'One pointer per array; repeatedly take the smaller head.', correct: true, feedback: 'Two sequences, same direction.' },
        { text: 'Converging pointers on one array.', feedback: 'There are two inputs.' },
        { text: 'Binary search each element.', feedback: 'Works but O(n log n).' },
        { text: 'HashSet union.', feedback: 'Loses order and duplicates.' },
      ],
    },
    {
      id: 'tp-a4',
      dimension: 'pattern',
      prompt: '"Return true if some pair in an unsorted array differs by exactly k, using O(1) extra space." Best approach?',
      options: [
        { text: 'Sort in place, then same-direction pointers i ≤ j adjusting by the difference.', correct: true, feedback: 'Sorting enables pointer moves; O(n log n) time, O(1) space.' },
        { text: 'HashSet lookups.', feedback: 'Linear time but O(n) space.' },
        { text: 'Converging pointers on the unsorted array.', feedback: 'Pointer rules need order.' },
        { text: 'XOR all values.', feedback: 'XOR does not test differences.' },
      ],
    },
    {
      id: 'tp-a5',
      dimension: 'complexity',
      prompt: '3Sum with sort + fix one + two pointers: time complexity?',
      options: [
        { text: 'O(n²)', correct: true, feedback: 'n choices × O(n) pointer scan; sorting is dominated.' },
        { text: 'O(n log n)', feedback: 'That is only the sort.' },
        { text: 'O(n³)', feedback: 'That is the brute force.' },
        { text: 'O(n)', feedback: 'Each fixed element needs its own scan.' },
      ],
    },
    {
      id: 'tp-a6',
      dimension: 'complexity',
      prompt: 'Why is Container With Most Water O(n) with two pointers?',
      options: [
        { text: 'Each step moves one pointer inward, and they meet after at most n − 1 steps.', correct: true, feedback: 'Correct.' },
        { text: 'Because heights are bounded by 10⁴.', feedback: 'The bound is irrelevant to complexity.' },
        { text: 'Because the array is sorted first.', feedback: 'The heights are not sorted.' },
        { text: 'It is O(n²).', feedback: 'Only one pointer moves per step.' },
      ],
    },
    {
      id: 'tp-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'A 3Sum solution forgets to skip duplicate values for the fixed element. On which inputs does it output a repeated triplet? Select all.',
      options: [
        { text: '`[-1, -1, 0, 1]`', correct: true, feedback: 'Fixing each −1 finds [−1, 0, 1] twice.' },
        { text: '`[0, 0, 0, 0]`', correct: true, feedback: 'Fixing index 0 and index 1 both find [0, 0, 0].' },
        { text: '`[-2, 0, 2]`', feedback: 'Only one triplet and no duplicate first values.' },
        { text: '`[1, 2, 3]`', feedback: 'No triplet at all.' },
      ],
    },
    {
      id: 'tp-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which inputs should you test a converging pair-sum solution with? Select all.',
      options: [
        { text: 'Exactly two elements', correct: true, feedback: 'Smallest valid input.' },
        { text: 'The answer uses both extreme elements', correct: true, feedback: 'Found at the very first check.' },
        { text: 'Negative numbers', correct: true, feedback: 'Sums can be negative; the rules still apply.' },
        { text: 'An empty string', feedback: 'Not a valid input type for this problem.' },
      ],
    },
  ],
  implementation: { problemId: 'two-sum-closest', note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.' },
  explain: {
    prompt: 'Explain **why** your Closest Pair Sum solution never skips the best pair.',
    keyIdeas: [
      { idea: 'Array is sorted', keywords: ['sorted'] },
      { idea: 'Sum too small → move left; too big → move right', keywords: ['too small', 'too big', 'left++', 'right--', 'move'] },
      { idea: 'Discarded pairs are farther from target', keywords: ['farther', 'worse', 'discard', 'skip'] },
      { idea: 'Track best and tie rule', keywords: ['best', 'tie', 'smaller'] },
      { idea: 'O(n)', keywords: ['o(n)', 'linear'] },
    ],
    model:
      'Because the array is sorted, if the current sum is below the target, every pair using the current left element with a smaller right element has an even smaller sum, which is farther from the target, so discarding left is safe; symmetrically for sums above the target. I update the best sum (breaking ties toward the smaller sum) at every step, so the closest pair is always examined. Pointers move n − 1 times: O(n) time, O(1) space.',
  },
};
