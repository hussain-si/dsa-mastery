export default [
  {
    id: 'second-largest',
    title: 'Second Largest Element',
    topicId: 'arrays',
    level: 'basic',
    patterns: ['running-best'],
    statement: 'Given an integer array `nums`, return the **second largest distinct** value. If it does not exist (fewer than two distinct values), return `-1`.',
    examples: [
      { input: 'nums = [12, 35, 1, 10, 34, 1]', output: '34' },
      { input: 'nums = [10, 10, 10]', output: '-1', explain: 'Only one distinct value.' },
      { input: 'nums = [5, 9, 9]', output: '5', explain: 'The largest is 9; the second largest *distinct* value is 5.' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '0 ≤ nums[i] ≤ 10⁹ (so -1 can never be a real answer)'],
    understand: { asking: 'The largest value strictly smaller than the maximum.', input: 'Non-negative integers, duplicates allowed.', output: 'A value or -1.' },
    thinking: [
      'Sorting works but does more than needed.',
      'Two passes: find the max, then the largest value smaller than the max.',
      'One pass: keep `first` and `second`. A new maximum pushes the old `first` down into `second`.',
    ],
    hints: ['Duplicates of the maximum must not count as the second largest.', 'Keep two variables: the best and the second best so far.', 'When x > first, the old first becomes second. When first > x > second, x becomes second.'],
    solutions: [
      {
        id: 'sort',
        name: 'Sort, then scan from the end',
        idea: 'After sorting, walk left from the end until a value differs from the maximum.',
        code: `public int secondLargest(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    int max = a[a.length - 1];
    for (int i = a.length - 2; i >= 0; i--) {
        if (a[i] != max) return a[i];
    }
    return -1;
}`,
        steps: ['Clone so the caller\'s array is not reordered.', 'Skip every copy of the max.'],
        time: 'O(n log n)',
        space: 'O(n) for the clone',
        pros: ['Simple to reason about'],
        cons: ['Sorting is more work than needed'],
        when: 'When the array needs to be sorted anyway.',
      },
      {
        id: 'two-pass',
        name: 'Two passes',
        idea: 'Pass 1 finds the max; pass 2 finds the largest value below it.',
        code: `public int secondLargest(int[] nums) {
    int max = Integer.MIN_VALUE;
    for (int x : nums) max = Math.max(max, x);
    int second = -1;
    for (int x : nums) {
        if (x != max && x > second) second = x;
    }
    return second;
}`,
        steps: ['Find the max.', 'Ignore elements equal to max; keep the best of the rest.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Clear and linear'],
        cons: ['Reads the array twice'],
        when: 'Default; easiest correct O(n) version.',
      },
      {
        id: 'one-pass',
        name: 'One pass with first and second',
        idea: 'Update the top two values while scanning once.',
        code: `public int secondLargest(int[] nums) {
    int first = -1, second = -1;
    for (int x : nums) {
        if (x > first) {
            second = first;
            first = x;
        } else if (x < first && x > second) {
            second = x;
        }
    }
    return second;
}`,
        steps: ['A new maximum demotes the old maximum to second.', '`x < first` skips duplicates of the max.', 'Values are non-negative, so -1 works as "none yet".'],
        dryrun: {
          code: `int first = -1, second = -1;
for (int x : nums) {
    if (x > first) {
        second = first;
        first = x;
    } else if (x < first && x > second) {
        second = x;
    }
}
return second;`,
          steps: [
            { line: 1, note: 'nums = [12, 35, 1, 10, 34, 1].', vars: { first: -1, second: -1 }, array: { values: [12, 35, 1, 10, 34, 1] } },
            { line: 5, note: 'x = 12 > first: second = -1, first = 12.', vars: { x: 12, first: 12, second: -1 }, array: { values: [12, 35, 1, 10, 34, 1], highlight: [0] } },
            { line: 5, note: 'x = 35 > first: the old first (12) moves down to second.', vars: { x: 35, first: 35, second: 12 }, array: { values: [12, 35, 1, 10, 34, 1], highlight: [1] } },
            { line: 6, note: 'x = 1: not > first, not > second. Nothing changes. x = 10: same.', vars: { x: 10, first: 35, second: 12 }, array: { values: [12, 35, 1, 10, 34, 1], highlight: [3] } },
            { line: 7, note: 'x = 34: less than first, greater than second → second = 34.', vars: { x: 34, first: 35, second: 34 }, array: { values: [12, 35, 1, 10, 34, 1], highlight: [4] } },
            { line: 9, note: 'x = 1 changes nothing. Return 34.', vars: { first: 35, second: 34 }, output: '34' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Single pass', 'Extends to "top k" thinking'],
        cons: ['Easy to get the update order wrong'],
        when: 'When you can only read the data once (e.g. a stream).',
      },
    ],
    whyItWorks: 'Invariant: after each element, `first` is the largest value seen and `second` is the largest value seen that is strictly smaller than `first`. Both branches preserve it, so at the end `second` is the answer.',
    mistakes: ['Returning the second element of a sorted array without skipping duplicates.', 'Writing `first = x` before `second = first`, which loses the old maximum.', 'Using `x > second` without `x < first`, which lets duplicates of the max become second.'],
    edgeCases: ['All equal → -1', 'Length 1 → -1', 'Max appears several times'],
    variations: [{ title: 'Third largest distinct', note: 'Add a third variable and one more demotion step.' }, { title: 'Kth largest', note: 'Use a min-heap of size k (Priority Queue topic).' }],
    transfer: { pattern: 'Running best', same: 'One pass, update the best seen so far.', changes: 'Two "bests" with a demotion rule.' },
    workspace: {
      javaSignature: 'public int secondLargest(int[] nums)',
      js: {
        fn: 'secondLargest',
        params: ['nums'],
        tests: [
          { args: [[12, 35, 1, 10, 34, 1]], expected: 34 },
          { args: [[10, 10, 10]], expected: -1 },
          { args: [[5, 9, 9]], expected: 5 },
          { args: [[7]], expected: -1 },
          { args: [[1, 2]], expected: 1 },
          { args: [[0, 0, 3, 3, 2]], expected: 2 },
        ],
        reference: `function secondLargest(nums) {
  let first = -1, second = -1;
  for (const x of nums) {
    if (x > first) { second = first; first = x; }
    else if (x < first && x > second) second = x;
  }
  return second;
}`,
      },
    },
  },

  {
    id: 'running-sum',
    title: 'Running Sum',
    topicId: 'arrays',
    level: 'basic',
    patterns: ['prefix-sum'],
    statement: 'Given an array `nums`, return an array `result` where `result[i] = nums[0] + nums[1] + … + nums[i]`.',
    examples: [
      { input: 'nums = [1, 2, 3, 4]', output: '[1, 3, 6, 10]' },
      { input: 'nums = [3, -1, 2]', output: '[3, 2, 4]' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '-10⁴ ≤ nums[i] ≤ 10⁴'],
    understand: { asking: 'Every prefix total.', input: 'An integer array.', output: 'An array of the same length.' },
    thinking: ['Computing each prefix from scratch repeats work: O(n²).', 'Each prefix is the previous prefix plus one element: O(n).'],
    hints: ['How does result[i] relate to result[i - 1]?'],
    solutions: [
      {
        id: 'brute',
        name: 'Recompute each prefix',
        idea: 'For each i, add nums[0..i] from scratch.',
        code: `public int[] runningSum(int[] nums) {
    int[] result = new int[nums.length];
    for (int i = 0; i < nums.length; i++) {
        for (int j = 0; j <= i; j++) result[i] += nums[j];
    }
    return result;
}`,
        steps: ['Inner loop sums the prefix.'],
        time: 'O(n²)',
        space: 'O(n) for the result',
        pros: ['Direct translation of the definition'],
        cons: ['Repeats the same additions'],
        when: 'Never needed; shown to motivate reuse.',
      },
      {
        id: 'reuse',
        name: 'Reuse the previous prefix',
        idea: '`result[i] = result[i-1] + nums[i]`.',
        code: `public int[] runningSum(int[] nums) {
    int[] result = new int[nums.length];
    result[0] = nums[0];
    for (int i = 1; i < nums.length; i++) {
        result[i] = result[i - 1] + nums[i];
    }
    return result;
}`,
        steps: ['The first prefix is nums[0].', 'Every later prefix adds one element to the previous prefix.'],
        time: 'O(n)',
        space: 'O(n) for the output (O(1) extra)',
        pros: ['Linear', 'Does not modify the input'],
        cons: ['—'],
        when: 'Default.',
      },
      {
        id: 'inplace',
        name: 'In place',
        idea: 'Overwrite nums: `nums[i] += nums[i-1]`.',
        code: `public int[] runningSum(int[] nums) {
    for (int i = 1; i < nums.length; i++) nums[i] += nums[i - 1];
    return nums;
}`,
        steps: ['nums[i - 1] already holds its prefix when we reach i.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['No extra array'],
        cons: ['Destroys the original values'],
        when: 'When the caller no longer needs the input.',
      },
    ],
    noAlternatives: null,
    whyItWorks: 'prefix(i) = prefix(i-1) + nums[i] by definition of a sum, so each value is computed from the one before it in O(1).',
    mistakes: ['Starting the loop at 0 and reading `result[-1]`.', 'Forgetting to set `result[0]`.'],
    edgeCases: ['Single element', 'Negative numbers'],
    variations: [{ title: 'Range sum queries', note: 'Use the prefix array to answer sum(l..r) in O(1).' }, { title: 'Subarray Sum Equals K', note: 'Prefix sums + HashMap.', problemId: 'subarray-sum-k' }],
    transfer: { pattern: 'Prefix sums', same: 'Build totals incrementally.', changes: 'Here the prefix array itself is the answer.' },
    workspace: {
      javaSignature: 'public int[] runningSum(int[] nums)',
      js: {
        fn: 'runningSum',
        params: ['nums'],
        tests: [
          { args: [[1, 2, 3, 4]], expected: [1, 3, 6, 10] },
          { args: [[3, -1, 2]], expected: [3, 2, 4] },
          { args: [[5]], expected: [5] },
          { args: [[0, 0, 0]], expected: [0, 0, 0] },
        ],
        reference: `function runningSum(nums) {
  const r = [...nums];
  for (let i = 1; i < r.length; i++) r[i] += r[i - 1];
  return r;
}`,
      },
    },
  },

  {
    id: 'move-zeroes',
    title: 'Move Zeroes',
    topicId: 'arrays',
    level: 'intermediate',
    patterns: ['write-pointer', 'in-place'],
    statement: 'Given an integer array `nums`, move all `0`s to the end **in place** while keeping the relative order of the non-zero elements. Return the modified array (for testing).',
    examples: [
      { input: 'nums = [0, 1, 0, 3, 12]', output: '[1, 3, 12, 0, 0]' },
      { input: 'nums = [0]', output: '[0]' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁴', 'Do it without allocating another array (the optimal solution).'],
    understand: { asking: 'A stable partition: non-zeros first (in order), zeros after.', input: 'An array with any number of zeros.', output: 'The same array, rearranged.' },
    thinking: [
      'Easiest: build a new array with the non-zeros, then pad with zeros. O(n) extra space.',
      'To avoid extra space, use a **write pointer** `w`: copy each non-zero to `nums[w]` and advance `w`. Afterwards, fill `w..end` with zeros.',
      'Variant: swap `nums[i]` with `nums[w]` instead of copying, which finishes in a single pass.',
    ],
    hints: ['Where should the next non-zero element go?', 'Keep an index `w` = number of non-zeros placed so far.', 'After placing all non-zeros, what belongs in positions w..n-1?'],
    solutions: [
      {
        id: 'extra',
        name: 'Extra array',
        idea: 'Copy non-zeros into a new array; the rest stays 0.',
        code: `public int[] moveZeroes(int[] nums) {
    int[] out = new int[nums.length];
    int k = 0;
    for (int x : nums) {
        if (x != 0) out[k++] = x;
    }
    System.arraycopy(out, 0, nums, 0, nums.length);
    return nums;
}`,
        steps: ['New int arrays start filled with 0, so only non-zeros need copying.', 'Copy back to make the change in place.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Hard to get wrong'],
        cons: ['Allocates a second array'],
        when: 'When memory is not a concern.',
      },
      {
        id: 'write',
        name: 'Write pointer, then fill zeros',
        idea: 'Compact the non-zeros to the front, then zero the tail.',
        code: `public int[] moveZeroes(int[] nums) {
    int w = 0;
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] != 0) nums[w++] = nums[i];
    }
    while (w < nums.length) nums[w++] = 0;
    return nums;
}`,
        steps: ['`w` never passes `i`, so we never overwrite an element we still need to read.', 'After the loop, positions w..n-1 hold stale values; set them to 0.'],
        dryrun: {
          code: `int w = 0;
for (int i = 0; i < nums.length; i++) {
    if (nums[i] != 0) nums[w++] = nums[i];
}
while (w < nums.length) nums[w++] = 0;`,
          steps: [
            { line: 1, note: 'nums = [0, 1, 0, 3, 12]. w = 0.', vars: { w: 0 }, array: { values: [0, 1, 0, 3, 12], pointers: { w: 0 } } },
            { line: 3, note: 'i = 0: zero, skip.', vars: { i: 0, w: 0 }, array: { values: [0, 1, 0, 3, 12], highlight: [0], pointers: { i: 0, w: 0 } } },
            { line: 3, note: 'i = 1: 1 is non-zero → nums[0] = 1, w = 1.', vars: { i: 1, w: 1 }, array: { values: [1, 1, 0, 3, 12], ok: [0], pointers: { i: 1, w: 1 } } },
            { line: 3, note: 'i = 2: zero, skip.', vars: { i: 2, w: 1 }, array: { values: [1, 1, 0, 3, 12], highlight: [2], pointers: { i: 2, w: 1 } } },
            { line: 3, note: 'i = 3: 3 → nums[1] = 3, w = 2.', vars: { i: 3, w: 2 }, array: { values: [1, 3, 0, 3, 12], ok: [1], pointers: { i: 3, w: 2 } } },
            { line: 3, note: 'i = 4: 12 → nums[2] = 12, w = 3.', vars: { i: 4, w: 3 }, array: { values: [1, 3, 12, 3, 12], ok: [2], pointers: { i: 4, w: 3 } } },
            { line: 5, note: 'Fill indexes 3 and 4 with 0.', vars: { w: 5 }, array: { values: [1, 3, 12, 0, 0], ok: [0, 1, 2] }, output: '[1, 3, 12, 0, 0]' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['In place', 'Stable'],
        cons: ['Two loops (still linear)'],
        when: 'Default in-place answer.',
      },
      {
        id: 'swap',
        name: 'Write pointer with swaps',
        idea: 'Swap each non-zero into position w; zeros drift to the back.',
        code: `public int[] moveZeroes(int[] nums) {
    int w = 0;
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] != 0) {
            int tmp = nums[w];
            nums[w] = nums[i];
            nums[i] = tmp;
            w++;
        }
    }
    return nums;
}`,
        steps: ['Everything between w and i - 1 is zero, so the swap moves a zero to position i.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Single pass'],
        cons: ['More writes when there are few zeros'],
        when: 'When you want one pass.',
      },
    ],
    whyItWorks: 'Invariant: nums[0..w-1] holds the non-zeros seen so far, in their original order. Each non-zero is written exactly once at position w, which is never ahead of i.',
    mistakes: ['Using a second index that can overtake the read index, which overwrites unread values.', 'Forgetting to zero the tail in the copy version.', 'Sorting, which breaks the order of non-zeros.'],
    edgeCases: ['No zeros', 'All zeros', 'Single element'],
    variations: [{ title: 'Remove Element (value val)', note: 'Same write pointer; return w as the new length.' }, { title: 'Remove Duplicates from Sorted Array', note: 'Write pointer that keeps values different from the last kept one.', problemId: 'remove-duplicates-sorted' }],
    transfer: { pattern: 'Write pointer', same: 'Read index i, write index w ≤ i.', changes: 'The "keep" condition (here: non-zero).' },
    workspace: {
      javaSignature: 'public int[] moveZeroes(int[] nums)',
      js: {
        fn: 'moveZeroes',
        params: ['nums'],
        tests: [
          { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
          { args: [[0]], expected: [0] },
          { args: [[1, 2, 3]], expected: [1, 2, 3] },
          { args: [[0, 0, 1]], expected: [1, 0, 0] },
          { args: [[4, 0, 5, 0, 0, 6]], expected: [4, 5, 6, 0, 0, 0] },
        ],
        reference: `function moveZeroes(nums) {
  let w = 0;
  for (let i = 0; i < nums.length; i++) if (nums[i] !== 0) nums[w++] = nums[i];
  while (w < nums.length) nums[w++] = 0;
  return nums;
}`,
      },
    },
  },

  {
    id: 'best-time-stock',
    title: 'Best Time to Buy and Sell Stock',
    topicId: 'arrays',
    level: 'intermediate',
    patterns: ['running-best'],
    statement: '`prices[i]` is a stock price on day `i`. Choose one day to buy and a **later** day to sell. Return the maximum profit, or `0` if no profit is possible.',
    examples: [
      { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '5', explain: 'Buy at 1 (day 1), sell at 6 (day 4).' },
      { input: 'prices = [7, 6, 4, 3, 1]', output: '0', explain: 'Prices only fall.' },
    ],
    constraints: ['1 ≤ prices.length ≤ 10⁵', '0 ≤ prices[i] ≤ 10⁴'],
    understand: { asking: 'max(prices[j] - prices[i]) for i < j, or 0.', input: 'Daily prices.', output: 'One integer.' },
    thinking: [
      'Brute force: every buy day with every later sell day. O(n²).',
      'Fix the sell day j. The best buy day is the **cheapest day before j**. So keep a running minimum while scanning.',
      'At each day: profit if selling today = price − minSoFar; keep the best profit.',
    ],
    hints: ['If you sell on day j, which buy day is best?', 'Maintain the minimum price seen so far.'],
    solutions: [
      {
        id: 'brute',
        name: 'Every pair of days',
        idea: 'Try every (buy, sell) pair with buy < sell.',
        code: `public int maxProfit(int[] prices) {
    int best = 0;
    for (int i = 0; i < prices.length; i++)
        for (int j = i + 1; j < prices.length; j++)
            best = Math.max(best, prices[j] - prices[i]);
    return best;
}`,
        steps: ['All pairs i < j.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Obviously correct'],
        cons: ['Too slow for 10⁵ days'],
        when: 'Checking answers on small inputs.',
      },
      {
        id: 'min-so-far',
        name: 'Running minimum (optimal)',
        idea: 'Track the cheapest price so far and the best profit so far.',
        code: `public int maxProfit(int[] prices) {
    int minPrice = Integer.MAX_VALUE;
    int best = 0;
    for (int p : prices) {
        if (p < minPrice) minPrice = p;
        else best = Math.max(best, p - minPrice);
    }
    return best;
}`,
        steps: ['A new minimum cannot be a selling day with positive profit, so only update minPrice.', 'Otherwise, check the profit of selling today.'],
        dryrun: {
          code: `int minPrice = Integer.MAX_VALUE;
int best = 0;
for (int p : prices) {
    if (p < minPrice) minPrice = p;
    else best = Math.max(best, p - minPrice);
}
return best;`,
          steps: [
            { line: 4, note: 'prices = [7, 1, 5, 3, 6, 4]. p = 7 → new minimum.', vars: { p: 7, minPrice: 7, best: 0 }, array: { values: [7, 1, 5, 3, 6, 4], highlight: [0] } },
            { line: 4, note: 'p = 1 → new minimum.', vars: { p: 1, minPrice: 1, best: 0 }, array: { values: [7, 1, 5, 3, 6, 4], highlight: [1] } },
            { line: 5, note: 'p = 5 → profit 4. best = 4.', vars: { p: 5, minPrice: 1, best: 4 }, array: { values: [7, 1, 5, 3, 6, 4], highlight: [2] } },
            { line: 5, note: 'p = 3 → profit 2; best stays 4.', vars: { p: 3, minPrice: 1, best: 4 }, array: { values: [7, 1, 5, 3, 6, 4], highlight: [3] } },
            { line: 5, note: 'p = 6 → profit 5; best = 5.', vars: { p: 6, minPrice: 1, best: 5 }, array: { values: [7, 1, 5, 3, 6, 4], ok: [1, 4] } },
            { line: 7, note: 'p = 4 → profit 3. Return 5.', vars: { p: 4, minPrice: 1, best: 5 }, output: '5' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['One pass', 'Constant memory'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'For every possible sell day, the best buy day is the minimum price before it. The scan considers each sell day once and always knows that minimum, so the maximum profit over all sell days is found.',
    mistakes: ['Selling before buying (using the global min and max regardless of order).', 'Initialising best to a negative number: the answer must be at least 0.'],
    edgeCases: ['One day → 0', 'Strictly decreasing prices → 0', 'Minimum on the last day'],
    variations: [{ title: 'Unlimited transactions', note: 'Add every positive day-to-day increase (greedy).' }, { title: 'Maximum Subarray', note: 'Profits over consecutive days form a subarray-sum problem.', problemId: 'max-subarray' }],
    transfer: { pattern: 'Running best', same: 'Single scan with a remembered best.', changes: 'Remember the minimum, maximise a difference.' },
    workspace: {
      javaSignature: 'public int maxProfit(int[] prices)',
      js: {
        fn: 'maxProfit',
        params: ['prices'],
        tests: [
          { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
          { args: [[7, 6, 4, 3, 1]], expected: 0 },
          { args: [[5]], expected: 0 },
          { args: [[2, 4, 1]], expected: 2 },
          { args: [[3, 3, 5, 0, 0, 3, 1, 4]], expected: 4 },
        ],
        reference: `function maxProfit(prices) {
  let min = Infinity, best = 0;
  for (const p of prices) { if (p < min) min = p; else best = Math.max(best, p - min); }
  return best;
}`,
      },
    },
  },

  {
    id: 'rotate-array',
    title: 'Rotate Array',
    topicId: 'arrays',
    level: 'advanced',
    patterns: ['reversal', 'in-place'],
    statement: 'Rotate `nums` to the **right** by `k` steps in place (each step moves the last element to the front). Return the array for testing.',
    examples: [
      { input: 'nums = [1, 2, 3, 4, 5, 6, 7], k = 3', output: '[5, 6, 7, 1, 2, 3, 4]' },
      { input: 'nums = [-1, -100, 3, 99], k = 2', output: '[3, 99, -1, -100]' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '0 ≤ k ≤ 10⁵ (k may exceed the length)'],
    understand: { asking: 'Element at i moves to (i + k) % n.', input: 'An array and a step count.', output: 'The rotated array.' },
    thinking: [
      'Rotating by n is a full circle, so first reduce `k = k % n`.',
      'Simplest: an extra array where `out[(i + k) % n] = nums[i]`.',
      'O(1) space trick: reverse the whole array, then reverse the first k elements and the remaining n − k elements.',
    ],
    hints: ['What happens when k = n?', 'Where does element i end up?', 'Try reversing the whole array and look at what you get for k = 3.'],
    solutions: [
      {
        id: 'repeat',
        name: 'Rotate one step, k times',
        idea: 'Move the last element to the front k times.',
        code: `public int[] rotate(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    for (int s = 0; s < k; s++) {
        int last = nums[n - 1];
        for (int i = n - 1; i > 0; i--) nums[i] = nums[i - 1];
        nums[0] = last;
    }
    return nums;
}`,
        steps: ['Each step shifts every element right by one.'],
        time: 'O(n · k)',
        space: 'O(1)',
        pros: ['Mirrors the definition'],
        cons: ['Up to 10¹⁰ moves'],
        when: 'Tiny k only.',
      },
      {
        id: 'extra',
        name: 'Extra array',
        idea: 'Place each element at its final index directly.',
        code: `public int[] rotate(int[] nums, int k) {
    int n = nums.length;
    int[] out = new int[n];
    for (int i = 0; i < n; i++) out[(i + k) % n] = nums[i];
    System.arraycopy(out, 0, nums, 0, n);
    return nums;
}`,
        steps: ['`(i + k) % n` wraps indexes past the end back to the start.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Simple, linear'],
        cons: ['Extra array'],
        when: 'When memory is fine.',
      },
      {
        id: 'reverse',
        name: 'Three reversals (optimal)',
        idea: 'Reverse all, then reverse the first k and the last n − k.',
        code: `public int[] rotate(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
    return nums;
}

private void reverse(int[] a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i++] = a[j];
        a[j--] = t;
    }
}`,
        steps: [
          '[1,2,3,4,5,6,7] → reverse all → [7,6,5,4,3,2,1].',
          'Reverse first k = 3 → [5,6,7,4,3,2,1].',
          'Reverse the rest → [5,6,7,1,2,3,4].',
        ],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['In place and linear'],
        cons: ['Not obvious without having seen it'],
        when: 'When O(1) extra space is required.',
      },
    ],
    whyItWorks: 'Write the array as A·B where B is the last k elements. We want B·A. Reversing the whole gives rev(B)·rev(A); reversing each part again restores their internal order: B·A.',
    mistakes: ['Forgetting `k %= n` (index errors or extra work).', 'Rotating left instead of right.', 'Reversing with the wrong boundaries (k instead of k − 1).'],
    edgeCases: ['k = 0', 'k = n', 'k > n', 'n = 1'],
    variations: [{ title: 'Rotate left by k', note: 'Equivalent to rotating right by n − k.' }, { title: 'Reverse words in a string', note: 'Same "reverse all, then each part" trick.' }],
    transfer: { pattern: 'Two indices (reversal)', same: 'In-place swap from both ends.', changes: 'Applied to three ranges in sequence.' },
    workspace: {
      javaSignature: 'public int[] rotate(int[] nums, int k)',
      js: {
        fn: 'rotate',
        params: ['nums', 'k'],
        tests: [
          { args: [[1, 2, 3, 4, 5, 6, 7], 3], expected: [5, 6, 7, 1, 2, 3, 4] },
          { args: [[-1, -100, 3, 99], 2], expected: [3, 99, -1, -100] },
          { args: [[1, 2], 0], expected: [1, 2] },
          { args: [[1, 2, 3], 4], expected: [3, 1, 2] },
          { args: [[9], 5], expected: [9] },
        ],
        reference: `function rotate(nums, k) {
  const n = nums.length; k %= n;
  const rev = (i, j) => { while (i < j) { [nums[i], nums[j]] = [nums[j], nums[i]]; i++; j--; } };
  rev(0, n - 1); rev(0, k - 1); rev(k, n - 1);
  return nums;
}`,
      },
    },
  },

  {
    id: 'max-subarray',
    title: 'Maximum Subarray Sum',
    topicId: 'arrays',
    level: 'advanced',
    patterns: ['running-best', 'kadane'],
    statement: 'Given an integer array `nums`, return the **largest sum** of any non-empty contiguous subarray.',
    examples: [
      { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explain: '[4, -1, 2, 1] sums to 6.' },
      { input: 'nums = [-3, -1, -2]', output: '-1', explain: 'All negative: the best is the single largest element.' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '-10⁴ ≤ nums[i] ≤ 10⁴'],
    understand: { asking: 'Best total over all ranges i..j.', input: 'Integers, possibly all negative.', output: 'One integer.' },
    thinking: [
      'Brute force: every start, extend the end with a running sum: O(n²).',
      'Key question at each index: should the best subarray **ending here** extend the previous one, or start fresh here?',
      'Extend only if the previous best-ending-here is positive. That is Kadane\'s algorithm: `cur = max(x, cur + x)`.',
    ],
    hints: ['Think about the best subarray that ends exactly at index i.', 'If the best sum ending at i − 1 is negative, does it help to include it?'],
    solutions: [
      {
        id: 'brute',
        name: 'All subarrays with running sums',
        idea: 'Fix a start, extend the end, track the best.',
        code: `public int maxSubArray(int[] nums) {
    int best = Integer.MIN_VALUE;
    for (int i = 0; i < nums.length; i++) {
        int sum = 0;
        for (int j = i; j < nums.length; j++) {
            sum += nums[j];
            best = Math.max(best, sum);
        }
    }
    return best;
}`,
        steps: ['n(n+1)/2 subarrays, each extended in O(1).'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Clear'],
        cons: ['Slow for 10⁵'],
        when: 'Verification on small inputs.',
      },
      {
        id: 'kadane',
        name: "Kadane's algorithm (optimal)",
        idea: 'Best sum ending here = max(x, best ending at previous + x).',
        code: `public int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
    }
    return best;
}`,
        steps: ['`cur` = best sum of a subarray ending at i.', 'If `cur + nums[i]` is smaller than `nums[i]` alone, the previous part was negative: start over.', '`best` remembers the best `cur` ever seen.'],
        dryrun: {
          code: `int cur = nums[0], best = nums[0];
for (int i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
}
return best;`,
          steps: [
            { line: 1, note: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]. Start with the first element.', vars: { cur: -2, best: -2 }, array: { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4], highlight: [0] } },
            { line: 3, note: 'i=1: max(1, -2+1=-1) = 1. Starting fresh is better.', vars: { i: 1, cur: 1, best: 1 }, array: { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4], highlight: [1] } },
            { line: 3, note: 'i=2: max(-3, 1-3=-2) = -2.', vars: { i: 2, cur: -2, best: 1 }, array: { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4], highlight: [1, 2] } },
            { line: 3, note: 'i=3: max(4, -2+4=2) = 4. Restart at 4.', vars: { i: 3, cur: 4, best: 4 }, array: { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4], highlight: [3] } },
            { line: 3, note: 'i=4: max(-1, 3) = 3. i=5: max(2, 5) = 5. i=6: max(1, 6) = 6 → best = 6.', vars: { i: 6, cur: 6, best: 6 }, array: { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4], ok: [3, 4, 5, 6] } },
            { line: 3, note: 'i=7: max(-5, 1) = 1. i=8: max(4, 5) = 5. best stays 6.', vars: { i: 8, cur: 5, best: 6 }, array: { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4], highlight: [7, 8] } },
            { line: 6, note: 'Return 6.', vars: { best: 6 }, output: '6' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Linear, constant memory'],
        cons: ['Needs the "ending here" insight'],
        when: 'Default. It is also your first dynamic-programming recurrence.',
      },
    ],
    whyItWorks: 'Every subarray ends somewhere. For each end i, the best subarray ending at i either is just nums[i] or extends the best one ending at i−1; any other extension would be worse. So cur is optimal for each i, and best is the maximum over all ends.',
    mistakes: ['Initialising best to 0, which returns 0 for all-negative input.', 'Resetting cur to 0 instead of to nums[i].'],
    edgeCases: ['All negative', 'Single element', 'Best subarray is the whole array'],
    variations: [{ title: 'Maximum product subarray', note: 'Track both max and min ending here (negatives flip signs).' }, { title: 'Return the subarray bounds', note: 'Record the start whenever cur restarts.' }],
    transfer: { pattern: 'Running best → DP', same: 'One pass with a running value.', changes: 'The running value is "best ending here", a DP state.' },
    workspace: {
      javaSignature: 'public int maxSubArray(int[] nums)',
      js: {
        fn: 'maxSubArray',
        params: ['nums'],
        tests: [
          { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
          { args: [[-3, -1, -2]], expected: -1 },
          { args: [[5]], expected: 5 },
          { args: [[5, 4, -1, 7, 8]], expected: 23 },
          { args: [[1, -10, 2, 2]], expected: 4 },
        ],
        reference: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) { cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur); }
  return best;
}`,
      },
    },
  },

  {
    id: 'pivot-index',
    title: 'Pivot Index',
    topicId: 'arrays',
    level: 'intermediate',
    assessmentOnly: true,
    patterns: ['prefix-sum'],
    statement: 'Return the **leftmost** index `i` where the sum of elements strictly to the left of `i` equals the sum strictly to the right. Return `-1` if no such index exists. (An empty side sums to 0.)',
    examples: [
      { input: 'nums = [1, 7, 3, 6, 5, 6]', output: '3', explain: 'Left 1+7+3 = 11, right 5+6 = 11.' },
      { input: 'nums = [2, 1, -1]', output: '0', explain: 'Left is empty (0); right is 1 + (-1) = 0.' },
      { input: 'nums = [1, 2, 3]', output: '-1' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁴', '-1000 ≤ nums[i] ≤ 1000'],
    understand: { asking: 'First index where leftSum == rightSum.', input: 'Integers, may be negative.', output: 'An index or -1.' },
    thinking: ['Recomputing both sides for each index is O(n²).', 'Total is fixed. With a running left sum, right = total − left − nums[i].'],
    hints: ['Compute the total once.', 'Keep a running left sum.'],
    solutions: [
      {
        id: 'brute',
        name: 'Recompute both sides',
        idea: 'For each i, sum the left and right parts.',
        code: `public int pivotIndex(int[] nums) {
    for (int i = 0; i < nums.length; i++) {
        int left = 0, right = 0;
        for (int j = 0; j < i; j++) left += nums[j];
        for (int j = i + 1; j < nums.length; j++) right += nums[j];
        if (left == right) return i;
    }
    return -1;
}`,
        steps: ['Two inner loops per index.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Direct'],
        cons: ['Quadratic'],
        when: 'Small inputs.',
      },
      {
        id: 'prefix',
        name: 'Total and running left sum',
        idea: 'right = total − left − nums[i].',
        code: `public int pivotIndex(int[] nums) {
    int total = 0;
    for (int x : nums) total += x;
    int left = 0;
    for (int i = 0; i < nums.length; i++) {
        if (left == total - left - nums[i]) return i;
        left += nums[i];
    }
    return -1;
}`,
        steps: ['Check before adding nums[i] to left, because the pivot itself belongs to neither side.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Linear'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'At index i, `left` is exactly the sum of nums[0..i−1], and the right side is everything else minus nums[i]. Scanning left to right returns the leftmost match.',
    mistakes: ['Adding nums[i] to left before checking.', 'Returning the last match instead of the first.'],
    edgeCases: ['Pivot at index 0 or n−1', 'Negative numbers', 'No pivot'],
    variations: [{ title: 'Equal partition point', note: 'Same running-sum idea.' }],
    workspace: {
      javaSignature: 'public int pivotIndex(int[] nums)',
      js: {
        fn: 'pivotIndex',
        params: ['nums'],
        tests: [
          { args: [[1, 7, 3, 6, 5, 6]], expected: 3 },
          { args: [[2, 1, -1]], expected: 0 },
          { args: [[1, 2, 3]], expected: -1 },
          { args: [[0]], expected: 0 },
          { args: [[-1, -1, 0, 1, 1, 0]], expected: 5 },
        ],
        reference: `function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) { if (left === total - left - nums[i]) return i; left += nums[i]; }
  return -1;
}`,
      },
    },
  },
];
