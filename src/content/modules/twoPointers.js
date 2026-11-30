export default {
  id: 'two-pointers',
  topicId: 'two-pointers',
  title: 'Two Pointers',
  subtitle: 'Two indices moving through data to replace nested loops: converging, same-direction, and fix-one-plus-two.',
  estimatedMinutes: 65,
  objectives: [
    'Explain why moving one pointer safely discards many possibilities at once',
    'Apply the converging pattern (pair sums, palindromes, container problems)',
    'Apply the same-direction pattern (read/write pointers, in-place filtering)',
    'Combine sorting with two pointers, and fix one element plus two pointers for 3Sum',
    'Recognise when two pointers do NOT apply (unsorted pair search → HashMap)',
  ],
  sections: [
    {
      id: 'what',
      step: 'concept',
      title: 'What are two pointers?',
      blocks: [
        {
          type: 'text',
          md: `"Pointers" here are simply **two index variables** into the same array or string (sometimes two different arrays). Instead of checking every pair with nested loops, you move the two indices according to a rule, and each move rules out many pairs at once.

There are two main shapes:`,
        },
        {
          type: 'compare',
          columns: [
            {
              title: 'Converging (opposite ends)',
              md: '`left` starts at 0, `right` at n − 1, and they move toward each other. Used for pair sums in sorted arrays, palindromes, reversing, and container problems.',
              code: `int left = 0, right = n - 1;\nwhile (left < right) {\n    // look at a[left], a[right]\n    // move left++ or right-- (or both)\n}`,
            },
            {
              title: 'Same direction (read / write)',
              md: '`fast` reads every element; `slow` marks where the next kept element goes. Used for removing items in place, deduplicating sorted data, and subsequence checks.',
              code: `int slow = 0;\nfor (int fast = 0; fast < n; fast++) {\n    if (keep(a[fast])) a[slow++] = a[fast];\n}`,
            },
          ],
        },
      ],
      alt: [
        {
          type: 'text',
          md: 'Imagine two friends looking for two books whose prices add up to exactly ₹500 on a shelf sorted by price. One starts at the cheap end, the other at the expensive end. If their two books cost too much, the friend at the expensive end steps toward cheaper books. If too little, the friend at the cheap end steps up. Neither ever needs to walk back, and together they cover the shelf once.',
        },
      ],
    },
    {
      id: 'why',
      step: 'why',
      title: 'Why it works (and when it does not)',
      blocks: [
        {
          type: 'text',
          md: `Take a **sorted** array and look for two numbers that sum to \`target\`. Suppose \`a[left] + a[right] < target\`.

- \`a[right]\` is the **largest** remaining value. Even paired with it, \`a[left]\` is too small.
- So \`a[left]\` cannot be part of any answer. Discard it: \`left++\`. That single move eliminates up to n pairs.

Symmetrically, if the sum is too large, \`a[right]\` is too big even for the smallest partner: \`right--\`. Each step removes one element permanently, so there are at most n − 1 steps: **O(n)** instead of O(n²).`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The order is what makes it safe',
          md: 'The argument above used "a[right] is the largest remaining value". On an **unsorted** array that is false, and moving a pointer can skip the answer. For pair problems on unsorted data, either sort first (if positions do not matter) or use a HashMap (Two Sum).',
        },
      ],
    },
    {
      id: 'ops',
      step: 'java',
      title: 'The Java templates',
      blocks: [
        {
          type: 'code',
          title: 'Converging: pair with a given sum (sorted input)',
          run: 'class',
          code: `static int[] pairSum(int[] a, int target) {
    int left = 0, right = a.length - 1;
    while (left < right) {
        int sum = a[left] + a[right];
        if (sum == target) return new int[] {left, right};
        if (sum < target) left++;
        else right--;
    }
    return new int[] {-1, -1};
}

public static void main(String[] args) {
    System.out.println(Arrays.toString(pairSum(new int[] {1, 3, 4, 6, 8, 11}, 10)));
    System.out.println(Arrays.toString(pairSum(new int[] {1, 2, 5}, 10)));
}`,
          output: `[2, 3]
[-1, -1]`,
        },
        {
          type: 'code',
          title: 'Same direction: remove duplicates from a sorted array',
          run: 'class',
          code: `static int dedupe(int[] a) {
    if (a.length == 0) return 0;
    int slow = 1;                              // a[0] is always kept
    for (int fast = 1; fast < a.length; fast++) {
        if (a[fast] != a[slow - 1]) a[slow++] = a[fast];
    }
    return slow;                               // new length
}

public static void main(String[] args) {
    int[] a = {1, 1, 2, 3, 3, 3, 4};
    int k = dedupe(a);
    System.out.println(k + " " + Arrays.toString(Arrays.copyOf(a, k)));
}`,
          output: '4 [1, 2, 3, 4]',
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'Loop conditions',
          md: 'Converging loops use `left < right`: when they meet, a pair would use the same element twice. Use `left <= right` only when a single middle element must also be processed (for example, filling output from both ends).',
        },
        { type: 'exercise', id: 'tp-e1' },
        { type: 'exercise', id: 'tp-e2' },
        { type: 'exercise', id: 'tp-e3' },
      ],
      exercises: ['tp-e1', 'tp-e2', 'tp-e3'],
    },
    {
      id: 'lab',
      step: 'examples',
      title: 'Interactive: you move the pointers',
      blocks: [
        { type: 'text', md: 'Decide the move at each step. If you pick a wrong move, the lab explains exactly which pairs it would wrongly discard.' },
        { type: 'viz', name: 'two-pointers' },
        { type: 'heading', text: 'Example: valid palindrome (ignore case and punctuation)' },
        {
          type: 'code',
          run: 'class',
          code: `static boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
        l++;
        r--;
    }
    return true;
}

public static void main(String[] args) {
    System.out.println(isPalindrome("A man, a plan, a canal: Panama"));
    System.out.println(isPalindrome("race a car"));
}`,
          output: `true
false`,
          note: 'The inner `while` loops skip characters that do not count. They also check `l < r` so they never cross.',
        },
      ],
    },
    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: pair sum in a sorted array',
      blocks: [
        {
          type: 'dryrun',
          code: `int left = 0, right = a.length - 1;
while (left < right) {
    int sum = a[left] + a[right];
    if (sum == target) return new int[] {left, right};
    if (sum < target) left++;
    else right--;
}
return new int[] {-1, -1};`,
          input: 'a = [1, 3, 4, 6, 8, 11], target = 10',
          steps: [
            { line: 3, note: 'sum = 1 + 11 = 12 > 10.', vars: { left: 0, right: 5, sum: 12 }, array: { values: [1, 3, 4, 6, 8, 11], highlight: [0, 5], pointers: { left: 0, right: 5 } } },
            { line: 6, note: '11 is too big even with the smallest partner (1). No pair can use 11: right--.', vars: { left: 0, right: 4, sum: 12 }, array: { values: [1, 3, 4, 6, 8, 11], dim: [5], pointers: { left: 0, right: 4 } } },
            { line: 3, note: 'sum = 1 + 8 = 9 < 10.', vars: { left: 0, right: 4, sum: 9 }, array: { values: [1, 3, 4, 6, 8, 11], dim: [5], highlight: [0, 4], pointers: { left: 0, right: 4 } } },
            { line: 5, note: '1 is too small even with the largest remaining partner (8): left++.', vars: { left: 1, right: 4, sum: 9 }, array: { values: [1, 3, 4, 6, 8, 11], dim: [0, 5], pointers: { left: 1, right: 4 } } },
            { line: 3, note: 'sum = 3 + 8 = 11 > 10 → right--.', vars: { left: 1, right: 3, sum: 11 }, array: { values: [1, 3, 4, 6, 8, 11], dim: [0, 4, 5], pointers: { left: 1, right: 3 } } },
            { line: 3, note: 'sum = 3 + 6 = 9 < 10 → left++.', vars: { left: 2, right: 3, sum: 9 }, array: { values: [1, 3, 4, 6, 8, 11], dim: [0, 1, 4, 5], pointers: { left: 2, right: 3 } } },
            { line: 4, note: 'sum = 4 + 6 = 10: found [2, 3] after 5 checks. Brute force could need up to 15.', vars: { left: 2, right: 3, sum: 10 }, array: { values: [1, 3, 4, 6, 8, 11], ok: [2, 3] }, output: '[2, 3]' },
          ],
        },
      ],
    },
    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'exercise', id: 'tp-e4' },
        { type: 'exercise', id: 'tp-e5' },
        { type: 'exercise', id: 'tp-e6' },
        { type: 'exercise', id: 'tp-e7' },
      ],
      exercises: ['tp-e4', 'tp-e5', 'tp-e6', 'tp-e7'],
    },
    {
      id: 'patterns',
      step: 'pattern',
      title: 'Two-pointer patterns',
      blocks: [
        {
          type: 'table',
          columns: ['Pattern', 'Signal', 'Rule for moving'],
          rows: [
            ['Converging pair', '"sorted", "pair/triplet with sum", "closest sum"', 'Sum too small → left++; too big → right--'],
            ['Converging symmetric', '"palindrome", "reverse"', 'Compare/swap the ends, move both inward'],
            ['Converging greedy', '"container", "max area", "trapping"', 'Move the pointer at the limiting (smaller) side'],
            ['Same direction filter', '"in place", "remove", "deduplicate", "keep order"', 'fast reads everything; slow writes kept items'],
            ['Two sequences', '"merge sorted", "subsequence", "intersection of sorted"', 'Advance the pointer with the smaller / matched value'],
            ['Fix one + two pointers', '"three numbers", "triplets"', 'Sort, fix i, run converging pair on the rest'],
          ],
        },
        {
          type: 'transfer',
          title: 'Transfer: the same moves in new problems',
          items: [
            { title: 'Pair sum → Two Sum II', problemId: 'two-sum-sorted', same: 'Converging pair rule.', changes: 'Return 1-based indexes.' },
            { title: 'Pair sum → 3Sum', problemId: 'three-sum', same: 'Converging pair on a sorted range.', changes: 'Fix one value first; skip duplicates to avoid repeated triplets.' },
            { title: 'Reverse → Valid Palindrome', problemId: 'valid-palindrome', same: 'Compare ends, move inward.', changes: 'Skip non-alphanumeric characters, ignore case.' },
            { title: 'Write pointer → Remove Duplicates', problemId: 'remove-duplicates-sorted', same: 'slow writes, fast reads.', changes: 'Keep a value only if it differs from the last kept value.' },
            { title: 'Converging → Container With Most Water', problemId: 'container-water', same: 'Start wide, shrink inward.', changes: 'Move the shorter side, because it limits the area.' },
          ],
        },
        { type: 'exercise', id: 'tp-e8' },
        { type: 'exercise', id: 'tp-e9' },
        { type: 'exercise', id: 'tp-e10' },
      ],
      exercises: ['tp-e8', 'tp-e9', 'tp-e10'],
    },
    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: Two Sum II (sorted input)',
      blocks: [
        { type: 'text', md: 'Four correct approaches with different trade-offs. When the input is already sorted, two pointers reach O(n) time **and** O(1) space; the HashMap version is O(n) but needs O(n) memory.' },
        { type: 'solutions', problemId: 'two-sum-sorted' },
      ],
    },
    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [{ type: 'problems', ids: ['valid-palindrome', 'remove-duplicates-sorted', 'two-sum-sorted', 'squares-sorted', 'container-water', 'three-sum'] }],
      problems: ['valid-palindrome', 'remove-duplicates-sorted', 'two-sum-sorted', 'squares-sorted', 'container-water', 'three-sum'],
      requireAttempts: 2,
    },
    {
      id: 'summary',
      step: 'summary',
      title: 'Summary and revision',
      blocks: [
        {
          type: 'keypoints',
          items: [
            'Two pointers replace nested loops when each move can **safely discard** candidates.',
            'Converging pointers need an ordering argument (usually sorted input).',
            'Same-direction pointers filter or compact data in place: O(n) time, O(1) space.',
            'Sort + two pointers costs O(n log n); fix-one + two pointers gives O(n²) for 3Sum.',
            'On unsorted pair problems where positions matter, use a HashMap instead.',
          ],
        },
        {
          type: 'mistakes',
          items: [
            'Using two pointers on unsorted data for pair sums.',
            '`left <= right` in pair problems (pairs an element with itself).',
            'Inner skip loops without `l < r`, which lets pointers cross.',
            'Moving the taller side in Container With Most Water.',
            'Forgetting to skip duplicates in 3Sum, producing repeated triplets.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'tp-e1',
      type: 'predict',
      level: 'basic',
      title: 'Reverse with two pointers',
      run: 'main',
      code: `char[] s = {'j', 'a', 'v', 'a', 's'};
int l = 0, r = s.length - 1;
while (l < r) {
    char t = s[l];
    s[l] = s[r];
    s[r] = t;
    l++;
    r--;
}
System.out.println(new String(s));`,
      answer: 'savaj',
      wrong: {
        java: 'The loop swaps characters; the array does not stay the same.',
        sjava: 'Each step swaps a mirrored pair: positions 0↔4, then 1↔3. The middle (2) stays.',
      },
      hints: ['Which pairs of positions are swapped?'],
      explain: 'Swaps 0↔4 (j,s) and 1↔3 (a,a); the middle v stays: "savaj".',
    },
    {
      id: 'tp-e2',
      type: 'fill',
      level: 'basic',
      title: 'Complete the converging pair search',
      prompt: '`nums` is sorted ascending. Fill in the loop condition and the two pointer moves.',
      code: `int left = 0, right = nums.length - 1;
while ([[0]]) {
    int sum = nums[left] + nums[right];
    if (sum == target) return new int[] {left, right};
    if (sum < target) [[1]];
    else [[2]];
}
return new int[] {-1, -1};`,
      blanks: [
        {
          accept: ['left < right', 'right > left'],
          wrong: { 'left <= right': 'When left == right both pointers are on the same element, and an element cannot pair with itself.', 'left < nums.length': 'The pointers move toward each other; stop when they meet.' },
          placeholder: 'condition',
        },
        { accept: ['left++', '++left', 'left += 1', 'left = left + 1'], wrong: { 'right--': 'The sum is too small. Making right smaller would decrease it further.', 'right++': 'right is already at the largest value it can be.' }, placeholder: 'too small' },
        { accept: ['right--', '--right', 'right -= 1', 'right = right - 1'], wrong: { 'left++': 'The sum is too big. Increasing left increases it further.', 'left--': 'Moving left back revisits discarded values.' }, placeholder: 'too big' },
      ],
      hints: ['If the sum is too small, which pointer can make it bigger?'],
      explain: 'Too small → increase the smaller side (left++). Too big → decrease the larger side (right--). Stop when they meet.',
    },
    {
      id: 'tp-e3',
      type: 'mcq',
      level: 'basic',
      title: 'Why can we discard a[left]?',
      prompt: 'In the sorted pair search, if `a[left] + a[right] < target`, why is it safe to do `left++`?',
      options: [
        { text: 'Because a[right] is the largest value left, so a[left] + anything remaining is also too small.', correct: true, feedback: 'Exactly. a[left] cannot be in any valid pair.' },
        { text: 'Because we already checked a[left] once.', feedback: 'Checking once is not enough. We need a reason why no other partner works.' },
        { text: 'Because left must always move before right.', feedback: 'There is no such rule; which pointer moves depends on the sum.' },
        { text: 'Because a[left] is smaller than the target.', feedback: 'Many valid pairs contain values smaller than the target.' },
      ],
      explain: 'Sortedness guarantees a[right] ≥ every remaining value. If even that partner is too small, a[left] is useless.',
    },
    {
      id: 'tp-e4',
      type: 'bug',
      level: 'intermediate',
      title: 'Find the bug: palindrome check',
      prompt: '`isPal("Racecar")` returns false. Find the bug.',
      code: `static boolean isPal(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
        if (s.charAt(l) != s.charAt(r)) return false;
        l++;
        r--;
    }
    return true;
}`,
      bugLine: 6,
      lineFeedback: { 4: 'Skipping non-alphanumeric characters from the left is correct.', 5: 'Skipping from the right is correct.', 3: '`l < r` is right for symmetric comparison.' },
      fixes: [
        { text: '`if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;`', correct: true, feedback: 'Correct. Compare case-insensitively.' },
        { text: 'Call `s.toUpperCase()` at the end of the method', feedback: 'Strings are immutable and the comparison already happened; this changes nothing.' },
        { text: '`if (s.charAt(l) == s.charAt(r)) return false;`', feedback: 'That inverts the logic: matching characters would fail.' },
        { text: 'Use `equals` instead of `!=`', feedback: '`charAt` returns primitive chars, for which `!=` is correct. The issue is case.' },
      ],
      hints: ["Compare 'R' and 'r'."],
      explain: "'R' and 'r' are different chars. The comparison must ignore case.",
    },
    {
      id: 'tp-e5',
      type: 'trace',
      level: 'basic',
      title: 'Dry run: remove duplicates (sorted)',
      prompt: 'For `a = [1, 1, 2, 3, 3]`, slow starts at 1. For each fast, fill in whether a value is written and slow afterwards.',
      code: `int slow = 1;
for (int fast = 1; fast < a.length; fast++) {
    if (a[fast] != a[slow - 1]) a[slow++] = a[fast];
}`,
      columns: [
        { key: 'fast', label: 'fast', given: true },
        { key: 'v', label: 'a[fast]', given: true },
        { key: 'w', label: 'written? (yes/no)' },
        { key: 'slow', label: 'slow after' },
      ],
      rows: [
        { fast: '1', v: '1', w: 'no', slow: '1' },
        { fast: '2', v: '2', w: 'yes', slow: '2' },
        { fast: '3', v: '3', w: 'yes', slow: '3' },
        { fast: '4', v: '3', w: 'no', slow: '3' },
      ],
      cellFeedback: { w: 'Compare a[fast] with the last kept value a[slow − 1].', slow: 'slow increases only when a value is written.' },
      explain: 'Kept values: 1, 2, 3 → new length 3.',
    },
    {
      id: 'tp-e6',
      type: 'choose',
      level: 'intermediate',
      title: 'Container With Most Water: which pointer moves?',
      prompt: 'Heights `[1, 8, 6, 2, 5, 4, 8, 3, 7]`. With left = 0 (height 1) and right = 8 (height 7), the area is min(1, 7) × 8 = 8. Which pointer should move next?',
      state: { array: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], highlight: [0, 8], pointers: { left: 0, right: 8 } }, vars: { area: 8, best: 8 } },
      options: [
        { text: 'Move left (the shorter line).', correct: true, feedback: 'Correct. Any container using height 1 is limited to height 1 with a smaller width, so it can never beat 8. Only replacing the short side can help.' },
        { text: 'Move right (the taller line).', feedback: 'The height stays capped at 1 (the left line) while the width shrinks, so every such container is worse.' },
        { text: 'Move both.', feedback: 'That could skip the best container that keeps the right line.' },
        { text: 'Stop: 8 is the answer.', feedback: 'The best is 49 (heights 8 and 7, width 7).' },
      ],
      explain: 'The shorter line limits the area. Keeping it while shrinking the width can only reduce the area, so discard it.',
    },
    {
      id: 'tp-e7',
      type: 'predict',
      level: 'intermediate',
      title: 'Squares of a sorted array',
      run: 'main',
      code: `int[] a = {-4, -1, 0, 3, 10};
int[] out = new int[a.length];
int l = 0, r = a.length - 1;
for (int k = a.length - 1; k >= 0; k--) {
    if (Math.abs(a[l]) > Math.abs(a[r])) {
        out[k] = a[l] * a[l];
        l++;
    } else {
        out[k] = a[r] * a[r];
        r--;
    }
}
System.out.println(Arrays.toString(out));`,
      answer: '[0, 1, 9, 16, 100]',
      wrong: {
        '[16, 1, 0, 9, 100]': 'The output is filled from the back with the largest square each time, so it ends up sorted.',
        '[100, 16, 9, 1, 0]': 'k runs from the last index down, so the largest square goes to the end.',
      },
      hints: ['The largest square always comes from one of the two ends. Where is it written?'],
      explain: 'The biggest absolute value is at an end. Writing from the back produces ascending order.',
    },
    {
      id: 'tp-e8',
      type: 'compare',
      level: 'intermediate',
      title: 'Is two pointers the right tool?',
      prompt: 'Return the **indices** of two numbers in an **unsorted** array that sum to a target. Which approach is best?',
      options: [
        { text: 'One-pass HashMap of value → index.', correct: true, feedback: 'O(n) and keeps original indices.' },
        { text: 'Converging two pointers directly on the unsorted array.', feedback: 'Without order, moving a pointer can skip the answer.' },
        { text: 'Sort, then two pointers, returning the sorted positions.', feedback: 'Sorting changes positions; you would need to carry the original indices along (O(n log n)).' },
        { text: 'Binary search for each complement.', feedback: 'Binary search needs sorted data too.' },
      ],
      explain: 'Two pointers rely on order. Unsorted + original indices → HashMap.',
    },
    {
      id: 'tp-e9',
      type: 'mcq',
      level: 'advanced',
      title: 'Counting pairs with two pointers',
      prompt: 'Sorted array, count pairs `(i < j)` with `a[i] + a[j] < target`. With converging pointers, when `a[left] + a[right] < target`, what should you add to the count?',
      options: [
        { text: '`right - left`, then `left++`', correct: true, feedback: 'Yes. a[left] pairs validly with every index from left + 1 to right (all are ≤ a[right]).' },
        { text: '1, then `left++`', feedback: 'That counts only (left, right), missing (left, left+1) … (left, right−1).' },
        { text: '`right - left`, then `right--`', feedback: 'After counting all pairs for left, it is left that is finished.' },
        { text: '1, then both pointers move', feedback: 'Misses many pairs.' },
      ],
      explain: 'Sortedness means every partner between left and right gives an even smaller sum, so all right − left pairs count at once.',
    },
    {
      id: 'tp-e10',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern: triplets',
      prompt: '"Find all unique triplets that sum to zero." What is the standard O(n²) approach?',
      options: [
        { text: 'Sort; for each i, run converging two pointers on i+1..n−1 for −a[i]; skip duplicate values.', correct: true, feedback: 'Correct: n iterations × O(n) pair search.' },
        { text: 'Three nested loops with a HashSet of triplets.', feedback: 'O(n³) time.' },
        { text: 'Binary search for each pair.', feedback: 'That gives O(n² log n), and you still need duplicate handling.' },
        { text: 'Sliding window of size 3.', feedback: 'Triplets do not need to be adjacent.' },
      ],
      explain: 'Fixing one element reduces 3Sum to a sorted two-sum problem.',
    },
  ],

  revision: [
    { q: 'Why is `left++` safe when the sorted pair sum is too small?', a: 'a[right] is the largest remaining value; if even it is too small with a[left], a[left] cannot be in any answer.' },
    { q: 'What are the two main two-pointer shapes?', a: 'Converging (from both ends inward) and same-direction (slow/fast read-write).' },
    { q: 'When should you NOT use two pointers for a pair sum?', a: 'When the array is unsorted and positions matter. Use a HashMap.' },
    { q: 'In Container With Most Water, which pointer moves and why?', a: 'The shorter line: it limits the height, so keeping it while narrowing can only shrink the area.' },
    { q: 'Time complexity of 3Sum with sort + two pointers?', a: 'O(n²) (sorting O(n log n) is dominated).' },
    { q: 'How do you remove duplicates from a sorted array in place?', a: 'slow writes a[fast] only if it differs from a[slow − 1]; slow is the new length.' },
  ],
  keyIdeas: [
    { idea: 'Two indices instead of nested loops', keywords: ['two index', 'two indices', 'two pointer', 'left', 'right'] },
    { idea: 'Each move discards candidates safely', keywords: ['discard', 'eliminate', 'skip', 'safe'] },
    { idea: 'Relies on sorted order', keywords: ['sorted', 'order'] },
    { idea: 'O(n) time', keywords: ['o(n)', 'linear'] },
    { idea: 'Converging / same direction', keywords: ['converg', 'both ends', 'same direction', 'slow', 'fast'] },
  ],
  modelExplanation:
    'Two pointers use two indices that move through the data according to a rule, instead of checking every pair with nested loops. In the converging form on a sorted array, if the pair sum is too small the left value cannot pair with anything (the right value is the largest left), so we move left; if too big we move right. Each move safely discards candidates, giving O(n) time and O(1) space. The same-direction form uses a slow write pointer and a fast read pointer to filter data in place.',
};
