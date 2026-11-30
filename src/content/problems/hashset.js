export default [
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    topicId: 'hashset',
    level: 'basic',
    patterns: ['seen-before'],
    statement: 'Return `true` if any value appears **at least twice** in `nums`, and `false` if every element is distinct.',
    examples: [
      { input: 'nums = [1, 2, 3, 1]', output: 'true' },
      { input: 'nums = [1, 2, 3, 4]', output: 'false' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '-10⁹ ≤ nums[i] ≤ 10⁹'],
    understand: { asking: 'Is there any repeated value?', input: 'Unsorted integers with a wide range.', output: 'A boolean.' },
    thinking: ['Brute force compares every pair: O(n²).', 'Sorting puts equal values next to each other: O(n log n).', 'A set remembers every earlier value: O(n).'],
    hints: ['What would you need to remember about earlier elements?', 'A HashSet answers "seen before?" in O(1).'],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force: compare all pairs',
        idea: 'Check every pair i < j.',
        code: `public boolean containsDuplicate(int[] nums) {
    for (int i = 0; i < nums.length; i++)
        for (int j = i + 1; j < nums.length; j++)
            if (nums[i] == nums[j]) return true;
    return false;
}`,
        steps: ['n(n−1)/2 comparisons.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['No memory, no modification'],
        cons: ['5×10⁹ comparisons at n = 10⁵'],
        when: 'Tiny arrays.',
      },
      {
        id: 'sort',
        name: 'Sort and compare neighbours',
        idea: 'After sorting, duplicates are adjacent.',
        code: `public boolean containsDuplicate(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    for (int i = 1; i < a.length; i++) {
        if (a[i] == a[i - 1]) return true;
    }
    return false;
}`,
        steps: ['Clone to avoid changing the caller\'s array (skip the clone if modification is allowed).'],
        time: 'O(n log n)',
        space: 'O(n) with the clone, O(1) without',
        pros: ['Little extra memory if sorting in place is allowed'],
        cons: ['Slower than hashing'],
        when: 'Memory-constrained, and modifying the input is acceptable.',
      },
      {
        id: 'set',
        name: 'HashSet (optimal time)',
        idea: 'Return true as soon as add() reports an existing value.',
        code: `public boolean containsDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (!seen.add(x)) return true;
    }
    return false;
}`,
        steps: ['`add` returns false for values already present.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear', 'Stops at the first duplicate'],
        cons: ['O(n) memory'],
        when: 'Default.',
      },
    ],
    noAlternatives:
      '**Why no bit-manipulation solution?** XOR tricks cancel values that appear an *even* number of times, so they only work under strict guarantees (for example "every value appears exactly twice except one"). Here values are arbitrary and may repeat any number of times, so XOR cannot tell you whether a duplicate exists. Compare with [Find the Duplicate Number](/practice/find-duplicate-number), where the constraints do make XOR valid.',
    whyItWorks: 'A duplicate exists exactly when, at some point in the scan, the current value is already in the set of earlier values.',
    mistakes: ['Using a List instead of a Set (O(n²)).', 'Sorting the input when the caller still needs its order.'],
    edgeCases: ['Length 1', 'Duplicate at the very end', 'Negative values'],
    variations: [{ title: 'Duplicate within distance k', note: 'Keep only the last k values in the set (sliding window).' }, { title: 'Find the Duplicate Number', note: 'Return the value; extra constraints unlock more solutions.', problemId: 'find-duplicate-number' }],
    transfer: { pattern: 'Seen-before', same: 'Check before you insert.', changes: '—' },
    workspace: {
      javaSignature: 'public boolean containsDuplicate(int[] nums)',
      js: {
        fn: 'containsDuplicate',
        params: ['nums'],
        tests: [
          { args: [[1, 2, 3, 1]], expected: true },
          { args: [[1, 2, 3, 4]], expected: false },
          { args: [[7]], expected: false },
          { args: [[-1, -1]], expected: true },
          { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
        ],
        reference: `function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) { if (seen.has(x)) return true; seen.add(x); }
  return false;
}`,
      },
    },
  },

  {
    id: 'intersection-arrays',
    title: 'Intersection of Two Arrays',
    topicId: 'hashset',
    level: 'basic',
    patterns: ['set-algebra'],
    statement: 'Return the **distinct** values that appear in both `a` and `b`, sorted in ascending order.',
    examples: [
      { input: 'a = [1, 2, 2, 1], b = [2, 2]', output: '[2]' },
      { input: 'a = [4, 9, 5], b = [9, 4, 9, 8, 4]', output: '[4, 9]' },
    ],
    constraints: ['1 ≤ a.length, b.length ≤ 1000', '0 ≤ values ≤ 1000'],
    understand: { asking: 'Set intersection, as a sorted array.', input: 'Two arrays with duplicates.', output: 'Sorted distinct common values.' },
    thinking: ['Put one array into a set; scan the other and collect values found in the set (into another set, to keep them distinct).'],
    hints: ['Which structure makes "is x in a?" O(1)?', 'Use a second set for the result so duplicates in b are not repeated.'],
    solutions: [
      {
        id: 'nested',
        name: 'Nested loops',
        idea: 'For each value of a, scan b.',
        code: `public int[] intersection(int[] a, int[] b) {
    Set<Integer> result = new TreeSet<>();
    for (int x : a)
        for (int y : b)
            if (x == y) result.add(x);
    int[] out = new int[result.size()];
    int i = 0;
    for (int x : result) out[i++] = x;
    return out;
}`,
        steps: ['TreeSet keeps the result distinct and sorted.'],
        time: 'O(n · m)',
        space: 'O(k)',
        pros: ['Simple'],
        cons: ['Quadratic'],
        when: 'Tiny inputs.',
      },
      {
        id: 'sets',
        name: 'Two sets',
        idea: 'Set of a; probe with b; collect hits.',
        code: `public int[] intersection(int[] a, int[] b) {
    Set<Integer> inA = new HashSet<>();
    for (int x : a) inA.add(x);
    Set<Integer> common = new HashSet<>();
    for (int y : b) {
        if (inA.contains(y)) common.add(y);
    }
    int[] out = new int[common.size()];
    int i = 0;
    for (int x : common) out[i++] = x;
    Arrays.sort(out);
    return out;
}`,
        steps: ['Build, probe, then sort the (small) result.'],
        time: 'O(n + m + k log k)',
        space: 'O(n + k)',
        pros: ['Linear in the input sizes'],
        cons: ['Extra memory'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'A value is in the result exactly when it is in a (checked via the set) and appears in b (found while scanning b). The result set removes repeats.',
    mistakes: ['Adding to a list and returning duplicates like [2, 2].', 'Forgetting to sort when the order is specified.'],
    edgeCases: ['No common values → []', 'One array much larger than the other'],
    variations: [{ title: 'Intersection with multiplicity', note: 'Use a HashMap of counts instead of a set.' }],
    transfer: { pattern: 'Set algebra', same: 'Membership via a set.', changes: 'Probe with a second collection.' },
    workspace: {
      javaSignature: 'public int[] intersection(int[] a, int[] b)',
      js: {
        fn: 'intersection',
        params: ['a', 'b'],
        tests: [
          { args: [[1, 2, 2, 1], [2, 2]], expected: [2] },
          { args: [[4, 9, 5], [9, 4, 9, 8, 4]], expected: [4, 9] },
          { args: [[1, 3], [2, 4]], expected: [] },
          { args: [[5, 5, 5], [5]], expected: [5] },
        ],
        reference: `function intersection(a, b) {
  const inA = new Set(a);
  return [...new Set(b.filter((y) => inA.has(y)))].sort((x, y) => x - y);
}`,
      },
    },
  },

  {
    id: 'find-duplicate-number',
    title: 'Find the Duplicate Number',
    topicId: 'hashset',
    level: 'intermediate',
    patterns: ['seen-before', 'frequency-counting', 'xor'],
    statement:
      'An array `nums` of length `n` contains every integer from `1` to `n − 1` exactly once, **plus one extra copy** of one of those values (so that value appears exactly twice). Return the duplicated value.',
    examples: [
      { input: 'nums = [1, 3, 4, 2, 2]', output: '2' },
      { input: 'nums = [3, 1, 3, 4, 2]', output: '3' },
    ],
    constraints: ['2 ≤ n ≤ 10⁵', 'Values 1..n−1 each appear once, and exactly one of them appears a second time'],
    understand: { asking: 'Which value appears twice?', input: 'n numbers drawn from 1..n−1 with one repeat.', output: 'The repeated value.' },
    thinking: [
      'A general duplicate finder (set or map) always works.',
      'The constraints are much stronger than "some duplicate exists": we know **exactly** which values are present and how often. That enables arithmetic and bitwise solutions with O(1) memory.',
      'XOR: if we XOR all of nums together with all of 1..n−1, every value appears an even number of times **except** the duplicate, which appears three times. Pairs cancel (x ^ x = 0), leaving the duplicate.',
    ],
    hints: ['A set gives an O(n) solution immediately.', 'Can you use what you know about the values 1..n−1 to avoid the set?', 'What does x ^ x equal? What about x ^ 0?'],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force',
        idea: 'Compare each pair until two match.',
        code: `public int findDuplicate(int[] nums) {
    for (int i = 0; i < nums.length; i++)
        for (int j = i + 1; j < nums.length; j++)
            if (nums[i] == nums[j]) return nums[i];
    return -1;
}`,
        steps: ['Nested comparisons, as in Contains Duplicate.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Needs no insight'],
        cons: ['Quadratic'],
        when: 'Very small n.',
      },
      {
        id: 'set',
        name: 'HashSet: seen before',
        idea: 'The first value whose add() fails is the duplicate.',
        code: `public int findDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (!seen.add(x)) return x;
    }
    return -1;
}`,
        steps: ['Previously stored elements are kept in the set.', 'The duplicate is the first add that returns false.'],
        dryrun: {
          code: `Set<Integer> seen = new HashSet<>();
for (int x : nums) {
    if (!seen.add(x)) return x;
}`,
          steps: [
            { line: 1, note: 'nums = [3, 1, 3, 4, 2].', array: { values: [3, 1, 3, 4, 2] }, set: { values: [] } },
            { line: 3, note: 'add(3) → true (new).', vars: { x: 3 }, array: { values: [3, 1, 3, 4, 2], highlight: [0] }, set: { values: [3], added: 3 } },
            { line: 3, note: 'add(1) → true.', vars: { x: 1 }, array: { values: [3, 1, 3, 4, 2], highlight: [1] }, set: { values: [3, 1], added: 1 } },
            { line: 3, note: 'add(3) → false: 3 was already stored. Return 3.', vars: { x: 3 }, array: { values: [3, 1, 3, 4, 2], bad: [0, 2] }, set: { values: [3, 1] }, output: '3' },
          ],
        },
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Works without the special constraints'],
        cons: ['O(n) memory'],
        when: 'Whenever you are not sure the strict constraints hold.',
      },
      {
        id: 'map',
        name: 'HashMap: frequency counting',
        idea: 'Count every value; the one with count 2 is the answer.',
        code: `public int findDuplicate(int[] nums) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) {
        int c = count.getOrDefault(x, 0) + 1;
        if (c == 2) return x;
        count.put(x, c);
    }
    return -1;
}`,
        steps: ['Frequency counting; return when a count reaches 2.', 'Same complexity as the set, but also gives counts if a variant needs them (e.g. "all values appearing more than once").'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Generalises to "appears k times"'],
        cons: ['More memory than a set'],
        when: 'When you need counts, not just presence.',
      },
      {
        id: 'xor',
        name: 'Bit manipulation: XOR (valid under these constraints)',
        idea: 'XOR all elements and all of 1..n−1; everything cancels except the duplicate.',
        code: `public int findDuplicate(int[] nums) {
    int x = 0;
    for (int v : nums) x ^= v;
    for (int v = 1; v < nums.length; v++) x ^= v;
    return x;
}`,
        steps: [
          'XOR facts: `a ^ a = 0`, `a ^ 0 = a`, and order does not matter.',
          'Each non-duplicate value v appears once in nums and once in 1..n−1: twice in total → cancels.',
          'The duplicate d appears twice in nums and once in 1..n−1: three times → `d ^ d ^ d = d`.',
        ],
        dryrun: {
          code: `int x = 0;
for (int v : nums) x ^= v;
for (int v = 1; v < nums.length; v++) x ^= v;
return x;`,
          steps: [
            { line: 2, note: 'nums = [1, 3, 2, 2] (n = 4, values 1..3). XOR of nums: 1 ^ 3 ^ 2 ^ 2 = 1 ^ 3 = 2 (binary 01 ^ 11 = 10).', vars: { x: 2 }, bits: { rows: [{ label: '1', value: 1 }, { label: '3', value: 3 }, { label: '2 ^ 2', value: 0 }, { label: 'x', value: 2 }], width: 4 } },
            { line: 3, note: 'XOR with 1 ^ 2 ^ 3 = 0 (01 ^ 10 = 11, 11 ^ 11 = 00). So x stays 2.', vars: { x: 2 }, bits: { rows: [{ label: '1^2^3', value: 0 }, { label: 'x', value: 2 }], width: 4 } },
            { line: 4, note: 'Return 2: every other value appeared exactly twice in total and cancelled out.', vars: { x: 2 }, output: '2' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Constant memory', 'No overflow (unlike summing)'],
        cons: [
          '**Only valid with these constraints.** If a value could appear three times, or some value in 1..n−1 could be missing, the cancellation argument breaks and the result is wrong.',
        ],
        when: 'Only when the input is guaranteed to be 1..n−1 plus exactly one extra copy. Otherwise use the HashSet.',
      },
    ],
    whyItWorks:
      'XOR is associative and commutative, x ^ x = 0 and x ^ 0 = x. Across nums and 1..n−1, every value except the duplicate occurs exactly twice and cancels; the duplicate occurs three times and leaves itself.',
    mistakes: ['Using XOR on inputs without the guarantee.', 'Looping the second XOR to n instead of n − 1.', 'Summing with int for large n without considering overflow (the sum solution).'],
    edgeCases: ['Duplicate is 1', 'Duplicate is n − 1', 'n = 2 → [1, 1]'],
    variations: [{ title: 'Missing Number', note: 'Same XOR cancellation, one value absent instead of doubled.', problemId: 'missing-number' }, { title: 'Contains Duplicate', note: 'No guarantees: XOR is not valid there.', problemId: 'contains-duplicate' }],
    transfer: { pattern: 'Seen-before → cancellation', same: 'Detect the value that breaks "each value once".', changes: 'Strong constraints replace memory with arithmetic.' },
    workspace: {
      javaSignature: 'public int findDuplicate(int[] nums)',
      js: {
        fn: 'findDuplicate',
        params: ['nums'],
        tests: [
          { args: [[1, 3, 4, 2, 2]], expected: 2 },
          { args: [[3, 1, 3, 4, 2]], expected: 3 },
          { args: [[1, 1]], expected: 1 },
          { args: [[2, 5, 4, 1, 3, 5]], expected: 5 },
        ],
        reference: `function findDuplicate(nums) {
  let x = 0;
  for (const v of nums) x ^= v;
  for (let v = 1; v < nums.length; v++) x ^= v;
  return x;
}`,
      },
    },
  },

  {
    id: 'happy-number',
    title: 'Happy Number',
    topicId: 'hashset',
    level: 'intermediate',
    patterns: ['cycle-detection', 'seen-before'],
    statement: 'Replace a positive integer `n` by the sum of the squares of its digits, repeatedly. `n` is **happy** if this process reaches `1`. Otherwise it loops forever. Return whether `n` is happy.',
    examples: [
      { input: 'n = 19', output: 'true', explain: '1²+9² = 82 → 68 → 100 → 1.' },
      { input: 'n = 2', output: 'false', explain: '2 → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4 (cycle).' },
    ],
    constraints: ['1 ≤ n ≤ 2³¹ − 1'],
    understand: { asking: 'Does the sequence reach 1, or cycle?', input: 'One integer.', output: 'A boolean.' },
    thinking: ['The sequence is deterministic: once a value repeats, it cycles forever.', 'So remember every value you have seen; stop at 1 (happy) or at a repeat (not happy).'],
    hints: ['How can you detect that you are going around in circles?', 'Write a helper that computes the digit-square sum.'],
    solutions: [
      {
        id: 'set',
        name: 'HashSet of seen values',
        idea: 'Stop at 1 or at the first repeated value.',
        code: `public boolean isHappy(int n) {
    Set<Integer> seen = new HashSet<>();
    while (n != 1 && seen.add(n)) {
        n = next(n);
    }
    return n == 1;
}

private int next(int n) {
    int sum = 0;
    while (n > 0) {
        int d = n % 10;
        sum += d * d;
        n /= 10;
    }
    return sum;
}`,
        steps: ['`seen.add(n)` returns false on a repeat, ending the loop.', '`n % 10` is the last digit, `n /= 10` drops it.'],
        time: 'O(log n) per step; the number of steps is small (values quickly drop below 243)',
        space: 'O(number of distinct values seen)',
        pros: ['Direct application of seen-before'],
        cons: ['Stores the visited values'],
        when: 'Default.',
      },
      {
        id: 'floyd',
        name: 'Fast and slow pointers',
        idea: 'Advance one value by one step and another by two; they meet inside any cycle.',
        code: `public boolean isHappy(int n) {
    int slow = n, fast = next(n);
    while (fast != 1 && slow != fast) {
        slow = next(slow);
        fast = next(next(fast));
    }
    return fast == 1;
}

private int next(int n) {
    int sum = 0;
    while (n > 0) {
        int d = n % 10;
        sum += d * d;
        n /= 10;
    }
    return sum;
}`,
        steps: ['If there is a cycle, the fast pointer gains one step per round and must meet the slow one.', '1 maps to itself, so reaching 1 is also a "cycle".'],
        time: 'Same order as the set version',
        space: 'O(1)',
        pros: ['Constant memory'],
        cons: ['Less obvious'],
        when: 'When memory matters; the same technique detects cycles in linked lists.',
      },
    ],
    whyItWorks: 'Values stay bounded, so the sequence must eventually repeat. A repeat without passing 1 means an endless cycle; reaching 1 means happy.',
    mistakes: ['Looping forever without cycle detection.', 'Getting the digit loop wrong (forgetting `n /= 10`).'],
    edgeCases: ['n = 1 → true', 'n = 7 → true (7 → 49 → 97 → 130 → 10 → 1)'],
    variations: [{ title: 'Linked list cycle', note: 'Same fast/slow pointers on nodes (Linked List topic).' }],
    transfer: { pattern: 'Cycle detection', same: 'Remember what you have seen.', changes: 'The things you see are process states, not input elements.' },
    workspace: {
      javaSignature: 'public boolean isHappy(int n)',
      js: {
        fn: 'isHappy',
        params: ['n'],
        tests: [
          { args: [19], expected: true },
          { args: [2], expected: false },
          { args: [1], expected: true },
          { args: [7], expected: true },
          { args: [4], expected: false },
        ],
        reference: `function isHappy(n) {
  const next = (x) => { let s = 0; while (x > 0) { const d = x % 10; s += d * d; x = Math.floor(x / 10); } return s; };
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) { seen.add(n); n = next(n); }
  return n === 1;
}`,
      },
    },
  },

  {
    id: 'longest-consecutive',
    title: 'Longest Consecutive Sequence',
    topicId: 'hashset',
    level: 'advanced',
    patterns: ['sequence-start', 'hashset'],
    statement: 'Given an unsorted array `nums`, return the length of the longest run of **consecutive integers** (in value, not position) that can be formed from its elements. Aim for O(n).',
    examples: [
      { input: 'nums = [100, 4, 200, 1, 3, 2]', output: '4', explain: '1, 2, 3, 4.' },
      { input: 'nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]', output: '9' },
    ],
    constraints: ['0 ≤ nums.length ≤ 10⁵', '-10⁹ ≤ nums[i] ≤ 10⁹'],
    understand: { asking: 'Largest set of values v, v+1, …, v+k−1 all present.', input: 'Unsorted, possibly duplicated integers.', output: 'A length.' },
    thinking: [
      'Sorting then scanning works in O(n log n).',
      'For O(n): put all values in a set. A run starts at x only if x − 1 is **not** present. From each start, count upward with O(1) lookups.',
      'Each value is counted once (from its run\'s start), so total work is O(n).',
    ],
    hints: ['How can you tell, in O(1), that x is the smallest value of its run?', 'Only start counting from such values.'],
    solutions: [
      {
        id: 'sort',
        name: 'Sort and scan',
        idea: 'After sorting, consecutive values are adjacent; skip duplicates.',
        code: `public int longestConsecutive(int[] nums) {
    if (nums.length == 0) return 0;
    int[] a = nums.clone();
    Arrays.sort(a);
    int best = 1, cur = 1;
    for (int i = 1; i < a.length; i++) {
        if (a[i] == a[i - 1]) continue;
        if (a[i] == a[i - 1] + 1) cur++;
        else cur = 1;
        best = Math.max(best, cur);
    }
    return best;
}`,
        steps: ['Duplicates neither extend nor break a run.'],
        time: 'O(n log n)',
        space: 'O(n) for the clone',
        pros: ['Simple'],
        cons: ['Not linear'],
        when: 'When O(n log n) is acceptable.',
      },
      {
        id: 'set',
        name: 'HashSet with run starts (optimal)',
        idea: 'Count upward only from values with no predecessor.',
        code: `public int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (!set.contains(x - 1)) {
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
    }
    return best;
}`,
        steps: ['Iterate over the set (not the array) so duplicates are not processed twice.', 'The inner while runs only from starts, so across all starts it visits each value once.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear'],
        cons: ['Hash overhead'],
        when: 'Large inputs; the classic O(n) answer.',
      },
    ],
    whyItWorks: 'Every run has exactly one smallest element, and only that element passes the `!contains(x − 1)` test. Counting from it visits each element of the run once, so the total inner-loop work over all runs is n.',
    mistakes: ['Counting from every element (O(n²) in the worst case).', 'Iterating the array with many duplicates of a start value.'],
    edgeCases: ['Empty array → 0', 'All duplicates', 'Negative numbers'],
    variations: [{ title: 'Return the run itself', note: 'Remember the best start.' }],
    transfer: { pattern: 'Membership on neighbours', same: 'O(1) set lookups.', changes: 'Query x − 1 and x + 1 instead of x.' },
    workspace: {
      javaSignature: 'public int longestConsecutive(int[] nums)',
      js: {
        fn: 'longestConsecutive',
        params: ['nums'],
        tests: [
          { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
          { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
          { args: [[]], expected: 0 },
          { args: [[1, 2, 0, 1]], expected: 3 },
          { args: [[-3, -2, -1, 10]], expected: 3 },
        ],
        reference: `function longestConsecutive(nums) {
  const s = new Set(nums); let best = 0;
  for (const x of s) if (!s.has(x - 1)) { let l = 1; while (s.has(x + l)) l++; best = Math.max(best, l); }
  return best;
}`,
      },
    },
  },

  {
    id: 'is-permutation',
    title: 'Valid Permutation',
    topicId: 'hashset',
    level: 'intermediate',
    assessmentOnly: true,
    patterns: ['seen-before', 'range-check'],
    statement: 'Given an array `nums` of length `n`, return `true` if it contains **every integer from 1 to n exactly once** (in any order).',
    examples: [
      { input: 'nums = [4, 1, 3, 2]', output: 'true' },
      { input: 'nums = [1, 2, 2]', output: 'false' },
      { input: 'nums = [2, 3, 4]', output: 'false', explain: '1 is missing and 4 is out of range.' },
    ],
    constraints: ['1 ≤ n ≤ 10⁵', '-10⁹ ≤ nums[i] ≤ 10⁹'],
    understand: { asking: 'Is nums exactly the set {1..n}?', input: 'n integers of any value.', output: 'A boolean.' },
    thinking: ['Every value must be in range 1..n and no value may repeat. With n values, that forces every number 1..n to appear.'],
    hints: ['If all n values are distinct and inside 1..n, can any number be missing?'],
    solutions: [
      {
        id: 'sort',
        name: 'Sort and check positions',
        idea: 'After sorting, a[i] must equal i + 1.',
        code: `public boolean isPermutation(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    for (int i = 0; i < a.length; i++) {
        if (a[i] != i + 1) return false;
    }
    return true;
}`,
        steps: ['Sorted 1..n is exactly [1, 2, …, n].'],
        time: 'O(n log n)',
        space: 'O(n)',
        pros: ['Simple'],
        cons: ['Not linear'],
        when: 'Small n.',
      },
      {
        id: 'set',
        name: 'HashSet with range check',
        idea: 'Reject out-of-range values and repeats.',
        code: `public boolean isPermutation(int[] nums) {
    int n = nums.length;
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (x < 1 || x > n || !seen.add(x)) return false;
    }
    return true;
}`,
        steps: ['n distinct values in 1..n cover the whole range (pigeonhole).'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear'],
        cons: ['—'],
        when: 'Default. A `boolean[n + 1]` works equally well because the range is known.',
      },
    ],
    whyItWorks: 'If n values are all distinct and each lies in 1..n, they must be exactly 1..n (there are only n slots).',
    mistakes: ['Checking only for duplicates (misses out-of-range values).', 'Checking only the sum (different multisets can share a sum).'],
    edgeCases: ['n = 1', 'Negative values', 'Value 0 or n + 1'],
    variations: [{ title: 'First missing positive', note: 'Use the array itself as a presence table.' }],
    workspace: {
      javaSignature: 'public boolean isPermutation(int[] nums)',
      js: {
        fn: 'isPermutation',
        params: ['nums'],
        tests: [
          { args: [[4, 1, 3, 2]], expected: true },
          { args: [[1, 2, 2]], expected: false },
          { args: [[2, 3, 4]], expected: false },
          { args: [[1]], expected: true },
          { args: [[0, 1]], expected: false },
          { args: [[3, 1, 2, 5, 4]], expected: true },
        ],
        reference: `function isPermutation(nums) {
  const n = nums.length, seen = new Set();
  for (const x of nums) { if (x < 1 || x > n || seen.has(x)) return false; seen.add(x); }
  return true;
}`,
      },
    },
  },
];
