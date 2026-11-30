export default {
  topicId: 'hashmap',
  title: 'HashMap mastery assessment',
  intro:
    'This assessment uses problems you have not practised. Answer without opening the lesson. Hints and solutions are hidden until you submit.',
  passing: 0.7,
  items: [
    {
      id: 'hm-a1',
      dimension: 'concept',
      prompt: 'What does this print?',
      code: `Map<String, Integer> m = new HashMap<>();
m.put("x", 1);
m.replace("y", 5);
m.put("x", m.get("x") + 10);
System.out.println(m.size() + " " + m.get("x"));`,
      options: [
        { text: '`1 11`', correct: true, feedback: '`replace` does nothing for a missing key, so the size stays 1; "x" becomes 11.' },
        { text: '`2 11`', feedback: '`replace("y", 5)` only updates existing keys. "y" was never added.' },
        { text: '`1 10`', feedback: '`m.get("x")` is 1, plus 10 is 11.' },
        { text: '`2 15`', feedback: 'Neither `replace` nor the arithmetic behaves that way.' },
      ],
    },
    {
      id: 'hm-a2',
      dimension: 'concept',
      prompt: 'Which statement about `HashMap` is **false**?',
      options: [
        { text: 'Iteration order is the insertion order.', correct: true, feedback: 'Correct, this is false. HashMap gives no order guarantee; LinkedHashMap keeps insertion order.' },
        { text: '`get` on a missing key returns `null`.', feedback: 'This is true.' },
        { text: '`put` returns the previous value or `null`.', feedback: 'This is true.' },
        { text: 'Average `containsKey` time is O(1).', feedback: 'This is true.' },
      ],
    },
    {
      id: 'hm-a3',
      dimension: 'pattern',
      prompt: '"Given two strings `s` and `t`, return true if `t` can be built using each letter of `s` at most once." Which approach fits?',
      options: [
        { text: 'Count letters of `s`, then decrement for each letter of `t`; fail if a count goes below 0.', correct: true, feedback: 'Yes. This is frequency counting with "spend" semantics.' },
        { text: 'Two pointers from both ends.', feedback: 'Order does not matter here, only counts.' },
        { text: 'Sort both strings and compare them for equality.', feedback: 'Equality would demand the same letters exactly; `t` may use fewer letters than `s` offers.' },
        { text: 'Binary search each letter of `t` in `s`.', feedback: 'Finding a letter once does not account for how many times it can be used.' },
      ],
    },
    {
      id: 'hm-a4',
      dimension: 'pattern',
      prompt: '"Return the length of the longest subarray whose sum is exactly k (values may be negative)." What should the map store?',
      options: [
        { text: 'prefix sum → the **first** index where it occurred', correct: true, feedback: 'Correct. The earliest start gives the longest subarray ending at the current index.' },
        { text: 'prefix sum → how many times it occurred', feedback: 'Counts answer "how many subarrays", not "how long".' },
        { text: 'value → index of its last occurrence', feedback: 'Single values do not tell you about subarray sums.' },
        { text: 'A HashSet of values seen', feedback: 'No sum information is kept.' },
      ],
    },
    {
      id: 'hm-a5',
      dimension: 'complexity',
      prompt: 'Group Anagrams with the sorted-letters key on n words of max length k. What is the time complexity?',
      options: [
        { text: 'O(n · k log k)', correct: true, feedback: 'Each of the n words is sorted in O(k log k); map operations are O(k) for hashing the key.' },
        { text: 'O(n log n)', feedback: 'We never sort the list of words, only the letters inside each word.' },
        { text: 'O(n²)', feedback: 'There is no pairwise comparison of words.' },
        { text: 'O(n)', feedback: 'This ignores the cost of processing each word\'s k letters.' },
      ],
    },
    {
      id: 'hm-a6',
      dimension: 'complexity',
      prompt: 'Two Sum with a HashMap: what are the time and **extra** space complexities?',
      options: [
        { text: 'O(n) time, O(n) space', correct: true, feedback: 'One pass with O(1) average map operations; the map may store all n elements.' },
        { text: 'O(n) time, O(1) space', feedback: 'The map grows with the input.' },
        { text: 'O(n log n) time, O(n) space', feedback: 'No sorting happens.' },
        { text: 'O(n²) time, O(1) space', feedback: 'That is the brute force.' },
      ],
    },
    {
      id: 'hm-a7',
      dimension: 'edge',
      multi: true,
      prompt: 'Your Two Sum code inserts `nums[j] → j` **before** checking for the complement. Select every input where it returns a wrong answer.',
      options: [
        { text: '`nums = [3, 2, 4], target = 6`', correct: true, feedback: 'At j = 0, 3 is inserted, then need = 3 is "found" at index 0 → [0, 0].' },
        { text: '`nums = [2, 7, 11, 15], target = 9`', feedback: 'No element equals target/2, so self-pairing cannot occur.' },
        { text: '`nums = [5, 1, 5], target = 10`', correct: true, feedback: 'At j = 0, 5 pairs with itself → [0, 0] instead of [0, 2].' },
        { text: '`nums = [1, 4], target = 5`', feedback: 'Works correctly: 4 finds 1 at index 0.' },
      ],
    },
    {
      id: 'hm-a8',
      dimension: 'edge',
      multi: true,
      prompt: 'Which inputs must a correct "count subarrays with sum k" solution handle specially or carefully? Select all that apply.',
      options: [
        { text: 'A subarray that starts at index 0 (needs the `{0: 1}` initial entry)', correct: true, feedback: 'Without the empty prefix, these subarrays are missed.' },
        { text: 'Negative numbers (rule out sliding window)', correct: true, feedback: 'Negatives break the "shrink when too big" rule.' },
        { text: 'k = 0 with zeros in the array', correct: true, feedback: 'Reading the map before updating it avoids counting empty subarrays.' },
        { text: 'Arrays longer than 10 elements', feedback: 'Length alone is not an edge case.' },
      ],
    },
  ],
  implementation: {
    problemId: 'count-pairs-sum',
    note: 'Solve it from scratch, then run the tests. Passing every test marks the unseen problem as solved.',
  },
  explain: {
    prompt: 'Explain **why** your solution for Count Pairs With Sum is correct and why it counts each pair exactly once.',
    keyIdeas: [
      { idea: 'Looks up the complement k − x', keywords: ['complement', 'k - x', 'k-x', 'k − x', 'target - '] },
      { idea: 'Stores counts of earlier values', keywords: ['count', 'frequen', 'how many'] },
      { idea: 'Counts before inserting the current value', keywords: ['before', 'self', 'itself'] },
      { idea: 'Each pair counted once (at its second index)', keywords: ['once', 'second', 'later', 'i < j', 'earlier'] },
      { idea: 'Linear time', keywords: ['o(n)', 'linear', 'one pass', 'single pass'] },
    ],
    model:
      'For each value x, every earlier value equal to k − x forms a valid pair with it, so I add the count of k − x seen so far. I only add x to the map after counting, so x never pairs with itself, and each pair (i, j) is counted exactly once, at index j. Map operations are O(1) on average, so the whole solution is O(n) time and O(n) space.',
  },
};
