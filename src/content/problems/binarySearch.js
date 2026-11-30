export default [
  {
    id: 'binary-search-basic',
    title: 'Binary Search',
    topicId: 'binary-search',
    level: 'basic',
    patterns: ['binary-search'],
    statement: 'Given a sorted array of **distinct** integers `nums` and a `target`, return the index of `target`, or `-1` if it is not present. Your algorithm must run in O(log n).',
    examples: [
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9', output: '4' },
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 2', output: '-1' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁴', 'nums is sorted ascending, values distinct'],
    understand: { asking: 'Where is target?', input: 'Sorted distinct integers.', output: 'Index or -1.' },
    thinking: ['Linear search is O(n); the "O(log n)" requirement plus "sorted" points straight to binary search.'],
    hints: ['Compare the target with the middle element.', 'Keep shrinking [lo, hi] until it is empty.'],
    solutions: [
      {
        id: 'linear',
        name: 'Linear scan',
        idea: 'Check every element.',
        code: `public int search(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] == target) return i;
    }
    return -1;
}`,
        steps: ['Ignores the sorted order.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Works on unsorted data'],
        cons: ['Does not meet O(log n)'],
        when: 'Unsorted data, or tiny arrays.',
      },
      {
        id: 'iterative',
        name: 'Iterative binary search',
        idea: 'Closed interval [lo, hi]; discard half each step.',
        code: `public int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
        steps: ['Invariant: if target exists, it lies in nums[lo..hi].'],
        time: 'O(log n)',
        space: 'O(1)',
        pros: ['Fast, constant memory'],
        cons: ['Boundary details need care'],
        when: 'Default.',
      },
      {
        id: 'recursive',
        name: 'Recursive binary search',
        idea: 'Same logic, expressed as a function on a subrange.',
        code: `public int search(int[] nums, int target) {
    return search(nums, target, 0, nums.length - 1);
}

private int search(int[] a, int target, int lo, int hi) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) return search(a, target, mid + 1, hi);
    return search(a, target, lo, mid - 1);
}`,
        steps: ['Base case: empty range.', 'Each call handles half of the previous range.'],
        time: 'O(log n)',
        space: 'O(log n) call stack',
        pros: ['Mirrors the definition'],
        cons: ['Uses stack space'],
        when: 'When recursion reads more naturally (e.g. teaching, divide and conquer).',
      },
    ],
    whyItWorks: 'Invariant: the target, if present, is always inside [lo, hi]. Each comparison removes a part that cannot contain it. When the range is empty, the target is absent.',
    mistakes: ['`while (lo < hi)` with the closed template (misses the last candidate).', '`lo = mid` (infinite loop).'],
    edgeCases: ['Single element', 'Target smaller than all / larger than all', 'Target at either end'],
    variations: [{ title: 'Search Insert Position', note: 'Return lo instead of -1.', problemId: 'search-insert' }],
    transfer: { pattern: 'Binary search', same: '—', changes: '—' },
    workspace: {
      javaSignature: 'public int search(int[] nums, int target)',
      js: {
        fn: 'search',
        params: ['nums', 'target'],
        tests: [
          { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
          { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
          { args: [[5], 5], expected: 0 },
          { args: [[1, 4, 6, 8, 10], 1], expected: 0 },
          { args: [[1, 4, 6, 8, 10], 10], expected: 4 },
          { args: [[1, 4, 6, 8, 10], 11], expected: -1 },
        ],
        reference: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`,
      },
    },
  },

  {
    id: 'search-insert',
    title: 'Search Insert Position',
    topicId: 'binary-search',
    level: 'basic',
    patterns: ['lower-bound'],
    statement: 'Given a sorted array of distinct integers and a `target`, return its index if found; otherwise return the index where it **would be inserted** to keep the order. Must be O(log n).',
    examples: [
      { input: 'nums = [1, 3, 5, 6], target = 5', output: '2' },
      { input: 'nums = [1, 3, 5, 6], target = 2', output: '1' },
      { input: 'nums = [1, 3, 5, 6], target = 7', output: '4' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁴', 'Sorted, distinct'],
    understand: { asking: 'The first index with nums[i] ≥ target.', input: 'Sorted distinct integers.', output: 'An index in 0..n.' },
    thinking: ['Both cases ("found" and "insert here") are the same question: the first index with a value ≥ target. That is the lower bound.'],
    hints: ['When the standard search fails, where does lo end up?', 'Or use the half-open "first index ≥ target" template directly.'],
    solutions: [
      {
        id: 'linear',
        name: 'Linear scan',
        idea: 'Return the first index whose value is ≥ target.',
        code: `public int searchInsert(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] >= target) return i;
    }
    return nums.length;
}`,
        steps: ['Stops at the first value not smaller than target.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['Not O(log n)'],
        when: 'Tiny arrays.',
      },
      {
        id: 'lower-bound',
        name: 'Lower bound (half-open)',
        idea: 'Find the first index with nums[i] ≥ target.',
        code: `public int searchInsert(int[] nums, int target) {
    int lo = 0, hi = nums.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
        steps: ['hi = n allows the answer "insert at the end".', 'A qualifying mid is kept (hi = mid).'],
        dryrun: {
          code: `int lo = 0, hi = nums.length;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
}
return lo;`,
          steps: [
            { line: 1, note: 'nums = [1, 3, 5, 6], target = 2. Answer lies in [0, 4].', vars: { lo: 0, hi: 4 }, array: { values: [1, 3, 5, 6], pointers: { lo: 0 } } },
            { line: 5, note: 'mid = 2, nums[2] = 5 ≥ 2 → hi = 2.', vars: { lo: 0, hi: 2, mid: 2 }, array: { values: [1, 3, 5, 6], highlight: [2], dim: [3], pointers: { lo: 0, mid: 2 } } },
            { line: 5, note: 'mid = 1, nums[1] = 3 ≥ 2 → hi = 1.', vars: { lo: 0, hi: 1, mid: 1 }, array: { values: [1, 3, 5, 6], highlight: [1], dim: [2, 3], pointers: { lo: 0, mid: 1 } } },
            { line: 4, note: 'mid = 0, nums[0] = 1 < 2 → lo = 1.', vars: { lo: 1, hi: 1, mid: 0 }, array: { values: [1, 3, 5, 6], highlight: [0], dim: [0, 2, 3], pointers: { lo: 1 } } },
            { line: 7, note: 'lo == hi == 1: insert 2 at index 1.', vars: { lo: 1, hi: 1 }, array: { values: [1, 3, 5, 6], ok: [1] }, output: '1' },
          ],
        },
        time: 'O(log n)',
        space: 'O(1)',
        pros: ['One template for found and not-found'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Invariant: every index < lo has a value < target, and every index ≥ hi has a value ≥ target. When lo == hi, lo is exactly the first index with value ≥ target.',
    mistakes: ['Starting with hi = n − 1, which makes "insert at the end" impossible.', 'Using `hi = mid - 1` in the half-open template.'],
    edgeCases: ['Target smaller than all → 0', 'Target larger than all → n'],
    variations: [{ title: 'First and Last Position', note: 'Lower and upper bounds.', problemId: 'first-last-position' }],
    transfer: { pattern: 'Boundary search', same: 'Halving.', changes: 'Search for a boundary, not an exact match.' },
    workspace: {
      javaSignature: 'public int searchInsert(int[] nums, int target)',
      js: {
        fn: 'searchInsert',
        params: ['nums', 'target'],
        tests: [
          { args: [[1, 3, 5, 6], 5], expected: 2 },
          { args: [[1, 3, 5, 6], 2], expected: 1 },
          { args: [[1, 3, 5, 6], 7], expected: 4 },
          { args: [[1, 3, 5, 6], 0], expected: 0 },
          { args: [[4], 4], expected: 0 },
        ],
        reference: `function searchInsert(nums, target) {
  let lo = 0, hi = nums.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (nums[mid] < target) lo = mid + 1; else hi = mid; }
  return lo;
}`,
      },
    },
  },

  {
    id: 'first-last-position',
    title: 'First and Last Position of a Value',
    topicId: 'binary-search',
    level: 'intermediate',
    patterns: ['lower-bound', 'upper-bound'],
    statement: 'Given a sorted array `nums` (duplicates allowed) and `target`, return `[first, last]`: the first and last index of `target`, or `[-1, -1]` if it is absent. Must be O(log n).',
    examples: [
      { input: 'nums = [5, 7, 7, 8, 8, 10], target = 8', output: '[3, 4]' },
      { input: 'nums = [5, 7, 7, 8, 8, 10], target = 6', output: '[-1, -1]' },
      { input: 'nums = [], target = 0', output: '[-1, -1]' },
    ],
    constraints: ['0 ≤ nums.length ≤ 10⁵', 'Sorted non-decreasing'],
    understand: { asking: 'The span of indexes holding target.', input: 'Sorted array with duplicates.', output: 'Two indexes.' },
    thinking: [
      'Finding any one occurrence and expanding left/right is O(k) for k copies, which is O(n) when the whole array is the target.',
      'Instead, find two boundaries: first index ≥ target, and first index > target. The last occurrence is the second boundary − 1.',
    ],
    hints: ['A normal binary search finds *some* occurrence. Which one do you need?', 'Search for the first index where nums[i] ≥ target, and for the first where nums[i] > target.'],
    solutions: [
      {
        id: 'linear',
        name: 'Linear scan',
        idea: 'Record the first and last index while scanning.',
        code: `public int[] searchRange(int[] nums, int target) {
    int first = -1, last = -1;
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] == target) {
            if (first == -1) first = i;
            last = i;
        }
    }
    return new int[] {first, last};
}`,
        steps: ['One pass.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Trivial'],
        cons: ['Not O(log n)'],
        when: 'Unsorted or tiny input.',
      },
      {
        id: 'expand',
        name: 'Binary search, then expand',
        idea: 'Find any occurrence, then walk left and right.',
        code: `public int[] searchRange(int[] nums, int target) {
    int i = Arrays.binarySearch(nums, target);
    if (i < 0) return new int[] {-1, -1};
    int l = i, r = i;
    while (l > 0 && nums[l - 1] == target) l--;
    while (r < nums.length - 1 && nums[r + 1] == target) r++;
    return new int[] {l, r};
}`,
        steps: ['The expansion costs one step per copy of target.'],
        time: 'O(log n + k), O(n) worst case',
        space: 'O(1)',
        pros: ['Short'],
        cons: ['Degrades when target repeats many times'],
        when: 'Few duplicates expected.',
      },
      {
        id: 'bounds',
        name: 'Two boundary searches (optimal)',
        idea: 'first = lowerBound(target); last = lowerBound(target + 1) − 1.',
        code: `public int[] searchRange(int[] nums, int target) {
    int first = lowerBound(nums, target);
    if (first == nums.length || nums[first] != target) return new int[] {-1, -1};
    int last = lowerBound(nums, target + 1) - 1;
    return new int[] {first, last};
}

private int lowerBound(int[] a, int x) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
        steps: ['lowerBound(target) is the first index with value ≥ target.', 'lowerBound(target + 1) is the first index with value > target (integers).', 'Check that the first position really holds target.'],
        time: 'O(log n)',
        space: 'O(1)',
        pros: ['Guaranteed O(log n)', 'Reuses one helper'],
        cons: ['target + 1 overflows if target = Integer.MAX_VALUE (use an explicit upper-bound helper then)'],
        when: 'Default; required when duplicates can be numerous.',
      },
    ],
    whyItWorks: 'In a sorted array all copies of target are contiguous, between the first index ≥ target and the first index > target. Both boundaries are found by binary search.',
    mistakes: ['Not verifying nums[first] == target.', 'Expanding linearly when many duplicates exist.'],
    edgeCases: ['Empty array', 'Target absent', 'Entire array equals target'],
    variations: [{ title: 'Count occurrences', note: 'last − first + 1 in O(log n).' }],
    transfer: { pattern: 'Boundary search', same: 'The lower-bound template.', changes: 'Applied twice to bracket a range.' },
    workspace: {
      javaSignature: 'public int[] searchRange(int[] nums, int target)',
      js: {
        fn: 'searchRange',
        params: ['nums', 'target'],
        tests: [
          { args: [[5, 7, 7, 8, 8, 10], 8], expected: [3, 4] },
          { args: [[5, 7, 7, 8, 8, 10], 6], expected: [-1, -1] },
          { args: [[], 0], expected: [-1, -1] },
          { args: [[2, 2, 2, 2], 2], expected: [0, 3] },
          { args: [[1], 1], expected: [0, 0] },
        ],
        reference: `function searchRange(nums, target) {
  const lb = (x) => { let lo = 0, hi = nums.length; while (lo < hi) { const m = (lo + hi) >> 1; if (nums[m] < x) lo = m + 1; else hi = m; } return lo; };
  const f = lb(target);
  if (f === nums.length || nums[f] !== target) return [-1, -1];
  return [f, lb(target + 1) - 1];
}`,
      },
    },
  },

  {
    id: 'sqrt-int',
    title: 'Integer Square Root',
    topicId: 'binary-search',
    level: 'intermediate',
    patterns: ['binary-search-on-answer'],
    statement: 'Given a non-negative integer `x`, return `⌊√x⌋` (the square root rounded down) **without** using `Math.sqrt` or `Math.pow`.',
    examples: [
      { input: 'x = 8', output: '2', explain: '√8 ≈ 2.83.' },
      { input: 'x = 16', output: '4' },
    ],
    constraints: ['0 ≤ x ≤ 2³¹ − 1'],
    understand: { asking: 'The largest r with r² ≤ x.', input: 'One int.', output: 'One int.' },
    thinking: [
      'Trying r = 0, 1, 2, … is O(√x), up to about 46,341 steps.',
      'The condition `r² ≤ x` is true for small r and false for large r: monotonic. Binary search for the last r where it holds.',
      'Use `long` for r * r: 46341² overflows int.',
    ],
    hints: ['Which values of r satisfy r * r ≤ x? Picture them on a number line.', 'Search the range [0, x] for the last r with r * r ≤ x.'],
    solutions: [
      {
        id: 'linear',
        name: 'Increment until too big',
        idea: 'Increase r while (r + 1)² ≤ x.',
        code: `public int mySqrt(int x) {
    long r = 0;
    while ((r + 1) * (r + 1) <= x) r++;
    return (int) r;
}`,
        steps: ['Long arithmetic avoids overflow.'],
        time: 'O(√x)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['~46,000 iterations for large x'],
        when: 'Small x.',
      },
      {
        id: 'binary',
        name: 'Binary search on the answer',
        idea: 'Find the last r in [0, x] with r² ≤ x.',
        code: `public int mySqrt(int x) {
    long lo = 0, hi = x;
    while (lo < hi) {
        long mid = lo + (hi - lo + 1) / 2;   // round up: we keep mid when it works
        if (mid * mid <= x) lo = mid;
        else hi = mid - 1;
    }
    return (int) lo;
}`,
        steps: [
          'This is the "last true" variant: when mid works we keep it with `lo = mid`.',
          'Because lo can stay equal to mid, mid must round **up**; otherwise lo = mid could loop forever.',
          '`long` prevents overflow of mid * mid.',
        ],
        dryrun: {
          code: `long lo = 0, hi = x;
while (lo < hi) {
    long mid = lo + (hi - lo + 1) / 2;
    if (mid * mid <= x) lo = mid;
    else hi = mid - 1;
}
return (int) lo;`,
          steps: [
            { line: 1, note: 'x = 8. The answer is in [0, 8].', vars: { lo: 0, hi: 8 } },
            { line: 5, note: 'mid = 4, 16 > 8 → hi = 3.', vars: { lo: 0, hi: 3, mid: 4 } },
            { line: 4, note: 'mid = 2, 4 ≤ 8 → lo = 2.', vars: { lo: 2, hi: 3, mid: 2 } },
            { line: 5, note: 'mid = 3, 9 > 8 → hi = 2.', vars: { lo: 2, hi: 2, mid: 3 } },
            { line: 7, note: 'lo == hi == 2. Return 2.', vars: { lo: 2, hi: 2 }, output: '2' },
          ],
        },
        time: 'O(log x)',
        space: 'O(1)',
        pros: ['About 31 iterations at most'],
        cons: ['Rounding-up detail'],
        when: 'Default; template for every "last value that satisfies…" problem.',
      },
    ],
    whyItWorks: 'r² ≤ x holds for all r up to ⌊√x⌋ and fails after, so the predicate is monotonic. Binary search converges on the last r where it holds.',
    mistakes: ['int overflow in mid * mid.', 'Rounding mid down with `lo = mid` (infinite loop when hi = lo + 1).'],
    edgeCases: ['x = 0', 'x = 1', 'x = 2³¹ − 1'],
    variations: [{ title: 'Valid perfect square', note: 'Same search; check whether lo² == x.' }, { title: 'Minimum speed / capacity problems', note: 'Same template with a different feasibility check.' }],
    transfer: { pattern: 'Binary search on the answer', same: 'Halve a range of candidates.', changes: 'Candidates are numbers, not array positions.' },
    workspace: {
      javaSignature: 'public int mySqrt(int x)',
      js: {
        fn: 'mySqrt',
        params: ['x'],
        tests: [
          { args: [8], expected: 2 },
          { args: [16], expected: 4 },
          { args: [0], expected: 0 },
          { args: [1], expected: 1 },
          { args: [2147483647], expected: 46340 },
        ],
        reference: `function mySqrt(x) {
  let lo = 0, hi = x;
  while (lo < hi) { const mid = lo + Math.floor((hi - lo + 1) / 2); if (mid * mid <= x) lo = mid; else hi = mid - 1; }
  return lo;
}`,
      },
    },
  },

  {
    id: 'rotated-search',
    title: 'Search in a Rotated Sorted Array',
    topicId: 'binary-search',
    level: 'advanced',
    patterns: ['binary-search', 'rotated'],
    statement: 'A sorted array of **distinct** integers was rotated at an unknown pivot (e.g. `[0,1,2,4,5,6,7]` → `[4,5,6,7,0,1,2]`). Given `nums` and `target`, return the index of `target` or `-1`, in O(log n).',
    examples: [
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4' },
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 3', output: '-1' },
      { input: 'nums = [1], target = 0', output: '-1' },
    ],
    constraints: ['1 ≤ nums.length ≤ 5000', 'Distinct values'],
    understand: { asking: 'Exact search in a rotated array.', input: 'A rotated sorted array.', output: 'Index or -1.' },
    thinking: [
      'The whole array is not sorted, but whenever you split it at mid, **at least one half is sorted**.',
      'If nums[lo] ≤ nums[mid], the left half [lo..mid] is sorted. Otherwise the right half [mid..hi] is.',
      'Check whether target lies within the sorted half\'s range. If yes, search there; if not, search the other half.',
    ],
    hints: ['Split at mid. Can both halves be unsorted?', 'Compare nums[lo] with nums[mid] to find the sorted half.', 'For the sorted half you can test "is target in [first, last]?" directly.'],
    solutions: [
      {
        id: 'linear',
        name: 'Linear scan',
        idea: 'Ignore the structure.',
        code: `public int search(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) if (nums[i] == target) return i;
    return -1;
}`,
        steps: ['O(n).'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Trivially correct'],
        cons: ['Not O(log n)'],
        when: 'Never, under the stated requirement.',
      },
      {
        id: 'pivot',
        name: 'Find the pivot, then binary search one side',
        idea: 'Locate the smallest element (rotation point) by binary search, then search the correct sorted part.',
        code: `public int search(int[] nums, int target) {
    int n = nums.length;
    int lo = 0, hi = n - 1;
    while (lo < hi) {                       // find index of the minimum
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int pivot = lo;
    int l = (target >= nums[pivot] && target <= nums[n - 1]) ? pivot : 0;
    int r = (l == pivot) ? n - 1 : pivot - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}`,
        steps: ['If nums[mid] > nums[hi], the minimum is to the right of mid.', 'The array is two sorted runs: [0..pivot−1] and [pivot..n−1]. Choose the one whose range contains target.'],
        time: 'O(log n)',
        space: 'O(1)',
        pros: ['Two familiar searches'],
        cons: ['Two passes'],
        when: 'When you also need the rotation point.',
      },
      {
        id: 'one-pass',
        name: 'One-pass modified binary search',
        idea: 'At each step, identify the sorted half and decide which half can contain target.',
        code: `public int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {                 // left half sorted
            if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                     // right half sorted
            if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
        steps: ['`<=` in `nums[lo] <= nums[mid]` handles lo == mid.', 'The range test is only reliable on the sorted half, so always test that half.'],
        dryrun: {
          code: `int lo = 0, hi = nums.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[lo] <= nums[mid]) {
        if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {
        if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}`,
          steps: [
            { line: 3, note: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0. mid = 3 (7).', vars: { lo: 0, hi: 6, mid: 3 }, array: { values: [4, 5, 6, 7, 0, 1, 2], highlight: [3], pointers: { lo: 0, mid: 3, hi: 6 } } },
            { line: 7, note: 'nums[0] = 4 ≤ 7: left half [4..7] is sorted. 0 is not in [4, 7), so go right: lo = 4.', vars: { lo: 4, hi: 6, mid: 3 }, array: { values: [4, 5, 6, 7, 0, 1, 2], dim: [0, 1, 2, 3], pointers: { lo: 4, hi: 6 } } },
            { line: 3, note: 'mid = 5 (1).', vars: { lo: 4, hi: 6, mid: 5 }, array: { values: [4, 5, 6, 7, 0, 1, 2], dim: [0, 1, 2, 3], highlight: [5], pointers: { lo: 4, mid: 5, hi: 6 } } },
            { line: 7, note: 'nums[4] = 0 ≤ 1: left half [0..1] sorted. 0 is in [0, 1) → hi = 4.', vars: { lo: 4, hi: 4, mid: 5 }, array: { values: [4, 5, 6, 7, 0, 1, 2], dim: [0, 1, 2, 3, 5, 6], pointers: { lo: 4, hi: 4 } } },
            { line: 4, note: 'mid = 4, nums[4] = 0 = target. Return 4.', vars: { lo: 4, hi: 4, mid: 4 }, array: { values: [4, 5, 6, 7, 0, 1, 2], ok: [4] }, output: '4' },
          ],
        },
        time: 'O(log n)',
        space: 'O(1)',
        pros: ['Single pass'],
        cons: ['Many boundary conditions to get right'],
        when: 'Default interview answer.',
      },
    ],
    whyItWorks: 'A rotated sorted array split at any mid has at least one sorted half. On a sorted half we can decide membership by comparing with its endpoints, so each step safely discards half of the range.',
    mistakes: ['Using `<` instead of `<=` in `nums[lo] <= nums[mid]` (fails when lo == mid).', 'Testing the range on the unsorted half.'],
    edgeCases: ['Not rotated at all', 'Single element', 'Target at the pivot'],
    variations: [{ title: 'Find the minimum in a rotated array', note: 'The pivot search above.' }, { title: 'With duplicates', note: 'When nums[lo] == nums[mid] == nums[hi], shrink both ends: worst case O(n).' }],
    transfer: { pattern: 'Binary search with a twist', same: 'Discard half per step.', changes: 'First decide which half is sorted.' },
    workspace: {
      javaSignature: 'public int search(int[] nums, int target)',
      js: {
        fn: 'search',
        params: ['nums', 'target'],
        tests: [
          { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
          { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
          { args: [[1], 0], expected: -1 },
          { args: [[3, 1], 1], expected: 1 },
          { args: [[1, 2, 3, 4, 5], 4], expected: 3 },
          { args: [[6, 7, 1, 2, 3, 4, 5], 6], expected: 0 },
        ],
        reference: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) { if (target >= nums[lo] && target < nums[mid]) hi = mid - 1; else lo = mid + 1; }
    else { if (target > nums[mid] && target <= nums[hi]) lo = mid + 1; else hi = mid - 1; }
  }
  return -1;
}`,
      },
    },
  },

  {
    id: 'smallest-divisor',
    title: 'Smallest Divisor Under a Threshold',
    topicId: 'binary-search',
    level: 'intermediate',
    assessmentOnly: true,
    patterns: ['binary-search-on-answer'],
    statement: 'Given positive integers `nums` and an integer `threshold`, choose a positive divisor `d`, divide every element by `d` **rounding up**, and sum the results. Return the **smallest** `d` for which that sum is `≤ threshold`. An answer always exists.',
    examples: [
      { input: 'nums = [1, 2, 5, 9], threshold = 6', output: '5', explain: 'd = 5 → 1 + 1 + 1 + 2 = 5 ≤ 6; d = 4 → 1 + 1 + 2 + 3 = 7 > 6.' },
      { input: 'nums = [44, 22, 33, 11, 1], threshold = 5', output: '44' },
    ],
    constraints: ['1 ≤ nums.length ≤ 5×10⁴', '1 ≤ nums[i] ≤ 10⁶', 'nums.length ≤ threshold ≤ 10⁶'],
    understand: { asking: 'Minimum d with sum(ceil(nums[i] / d)) ≤ threshold.', input: 'Positive integers and a threshold.', output: 'An integer d.' },
    thinking: ['Larger d never increases the sum, so "sum ≤ threshold" is monotonic in d.', 'Binary search d over [1, max(nums)].'],
    hints: ['How does the sum change as d grows?'],
    solutions: [
      {
        id: 'linear',
        name: 'Try every d',
        idea: 'Test d = 1, 2, 3, … until the sum fits.',
        code: `public int smallestDivisor(int[] nums, int threshold) {
    for (int d = 1; ; d++) {
        long sum = 0;
        for (int x : nums) sum += (x + d - 1) / d;
        if (sum <= threshold) return d;
    }
}`,
        steps: ['`(x + d - 1) / d` is the integer ceiling of x / d.'],
        time: 'O(max · n)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['Up to 10⁶ × 5×10⁴ operations'],
        when: 'Tiny inputs.',
      },
      {
        id: 'binary',
        name: 'Binary search on d',
        idea: 'First-true search over d in [1, max].',
        code: `public int smallestDivisor(int[] nums, int threshold) {
    int lo = 1, hi = 0;
    for (int x : nums) hi = Math.max(hi, x);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long sum = 0;
        for (int x : nums) sum += (x + mid - 1) / mid;
        if (sum <= threshold) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
        steps: ['With d = max, every term is 1, so the sum is n ≤ threshold: max always works.', 'ok(mid) → hi = mid; otherwise lo = mid + 1.'],
        time: 'O(n log max)',
        space: 'O(1)',
        pros: ['Fast'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Each ceil(x / d) is non-increasing in d, so the sum is non-increasing: the set of valid d is a suffix of [1, max]. Binary search finds its first element.',
    mistakes: ['Using floor division instead of ceiling.', 'Searching [1, threshold] instead of [1, max(nums)].'],
    edgeCases: ['threshold == n (answer is max)', 'Single element'],
    variations: [{ title: 'Minimum eating speed / ship capacity', note: 'Same first-true template.' }],
    workspace: {
      javaSignature: 'public int smallestDivisor(int[] nums, int threshold)',
      js: {
        fn: 'smallestDivisor',
        params: ['nums', 'threshold'],
        tests: [
          { args: [[1, 2, 5, 9], 6], expected: 5 },
          { args: [[44, 22, 33, 11, 1], 5], expected: 44 },
          { args: [[2, 3, 5, 7, 11], 11], expected: 3 },
          { args: [[19], 5], expected: 4 },
        ],
        reference: `function smallestDivisor(nums, threshold) {
  let lo = 1, hi = Math.max(...nums);
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const sum = nums.reduce((s, x) => s + Math.ceil(x / mid), 0);
    if (sum <= threshold) hi = mid; else lo = mid + 1;
  }
  return lo;
}`,
      },
    },
  },
];
