export default [
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    topicId: 'two-pointers',
    level: 'basic',
    patterns: ['converging'],
    statement: 'A phrase is a palindrome if, after lowercasing letters and removing all non-alphanumeric characters, it reads the same forward and backward. Return `true` if `s` is a palindrome.',
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true' },
      { input: 's = "race a car"', output: 'false' },
      { input: 's = " "', output: 'true', explain: 'After cleaning, the string is empty, which is a palindrome.' },
    ],
    constraints: ['1 ≤ s.length ≤ 2×10⁵', 'Printable ASCII characters'],
    understand: { asking: 'Symmetry after cleaning.', input: 'Any printable string.', output: 'A boolean.' },
    thinking: ['Option 1: build a cleaned, lowercased string and compare it with its reverse: O(n) time, O(n) space.', 'Option 2: compare from both ends, skipping characters that do not count: O(n) time, O(1) space.'],
    hints: ['Use one index from each end.', 'Skip characters that are not letters or digits, and compare case-insensitively.'],
    solutions: [
      {
        id: 'clean',
        name: 'Clean, then compare with the reverse',
        idea: 'Build the filtered string, reverse it, compare.',
        code: `public boolean isPalindrome(String s) {
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray()) {
        if (Character.isLetterOrDigit(c)) sb.append(Character.toLowerCase(c));
    }
    String clean = sb.toString();
    return clean.equals(sb.reverse().toString());
}`,
        steps: ['`toString()` is taken before `reverse()` mutates the builder.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Easy to reason about'],
        cons: ['Extra string copies'],
        when: 'When clarity matters more than memory.',
      },
      {
        id: 'pointers',
        name: 'Two pointers, skipping in place',
        idea: 'Compare valid characters from both ends.',
        code: `public boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
        l++;
        r--;
    }
    return true;
}`,
        steps: ['Skip loops keep `l < r` so the pointers never cross.', 'Compare lowercase versions.'],
        dryrun: {
          code: `int l = 0, r = s.length() - 1;
while (l < r) {
    while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
    while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
    if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
    l++;
    r--;
}
return true;`,
          steps: [
            { line: 1, note: 's = "Ab,a".', vars: { l: 0, r: 3 }, array: { values: ['A', 'b', ',', 'a'], pointers: { l: 0, r: 3 } } },
            { line: 5, note: "'A' vs 'a': equal ignoring case.", vars: { l: 0, r: 3 }, array: { values: ['A', 'b', ',', 'a'], ok: [0, 3], pointers: { l: 0, r: 3 } } },
            { line: 4, note: "Move inward: l = 1, r = 2. s[2] = ',' is skipped: r = 1. Now l == r.", vars: { l: 1, r: 1 }, array: { values: ['A', 'b', ',', 'a'], dim: [2], pointers: { l: 1, r: 1 } } },
            { line: 9, note: 'The loop ends (l is not < r). Return true: "aba" is a palindrome.', vars: { l: 1, r: 1 }, output: 'true' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['No extra memory'],
        cons: ['Careful boundary checks'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Pointers visit the cleaned characters from both ends in mirrored order; a palindrome means every mirrored pair matches.',
    mistakes: ['Forgetting case-insensitivity.', 'Skip loops without `l < r`.', 'Treating digits as non-alphanumeric.'],
    edgeCases: ['Only punctuation', 'Single character', 'Digits mixed with letters'],
    variations: [{ title: 'Palindrome after deleting at most one character', note: 'On the first mismatch, try skipping either side.' }],
    transfer: { pattern: 'Converging symmetric', same: 'Compare ends and move inward.', changes: 'Skip ignored characters.' },
    workspace: {
      javaSignature: 'public boolean isPalindrome(String s)',
      js: {
        fn: 'isPalindrome',
        params: ['s'],
        tests: [
          { args: ['A man, a plan, a canal: Panama'], expected: true },
          { args: ['race a car'], expected: false },
          { args: [' '], expected: true },
          { args: ['0P'], expected: false },
          { args: ['No lemon, no melon'], expected: true },
        ],
        reference: `function isPalindrome(s) {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return t === [...t].reverse().join('');
}`,
      },
    },
  },

  {
    id: 'remove-duplicates-sorted',
    title: 'Remove Duplicates from Sorted Array',
    topicId: 'two-pointers',
    level: 'basic',
    patterns: ['same-direction', 'write-pointer'],
    statement: 'Given a **sorted** array `nums`, remove duplicates **in place** so each value appears once, keeping the order. Return the number of unique values `k`; the first `k` positions must hold them. (Tests compare the first k elements.)',
    examples: [
      { input: 'nums = [1, 1, 2]', output: 'k = 2, nums starts with [1, 2]' },
      { input: 'nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]', output: 'k = 5, nums starts with [0, 1, 2, 3, 4]' },
    ],
    constraints: ['1 ≤ nums.length ≤ 3×10⁴', 'Sorted non-decreasing'],
    understand: { asking: 'Compact the distinct values to the front.', input: 'Sorted array with duplicates.', output: 'The unique prefix (returned as an array here for testing).' },
    thinking: ['Because the array is sorted, duplicates are adjacent: a value is new exactly when it differs from the last value kept.', 'Use a slow write pointer and a fast read pointer.'],
    hints: ['When is nums[fast] a new value?', 'Compare it with the last value you kept, nums[slow − 1].'],
    solutions: [
      {
        id: 'set',
        name: 'LinkedHashSet, then copy back',
        idea: 'Collect unique values in order, then write them to the front.',
        code: `public int[] removeDuplicates(int[] nums) {
    Set<Integer> uniq = new LinkedHashSet<>();
    for (int x : nums) uniq.add(x);
    int k = 0;
    for (int x : uniq) nums[k++] = x;
    return Arrays.copyOf(nums, k);
}`,
        steps: ['Ignores the sortedness.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Works on unsorted input too'],
        cons: ['Not in place in spirit'],
        when: 'Unsorted input.',
      },
      {
        id: 'pointers',
        name: 'Slow/fast pointers (in place)',
        idea: 'Write nums[fast] only when it differs from the last kept value.',
        code: `public int[] removeDuplicates(int[] nums) {
    int slow = 1;
    for (int fast = 1; fast < nums.length; fast++) {
        if (nums[fast] != nums[slow - 1]) nums[slow++] = nums[fast];
    }
    return Arrays.copyOf(nums, slow);
}`,
        steps: ['nums[0..slow−1] always holds the unique values seen so far.', '`Arrays.copyOf` is only for returning the result to the tests; k = slow.'],
        time: 'O(n)',
        space: 'O(1) extra',
        pros: ['True in-place compaction'],
        cons: ['Needs sorted input'],
        when: 'Default for sorted arrays.',
      },
    ],
    whyItWorks: 'In sorted data, equal values are contiguous, so comparing with the last kept value detects every duplicate. Each distinct value is written once, in order.',
    mistakes: ['Comparing nums[fast] with nums[fast − 1] while also overwriting earlier positions (works here, but breaks for the "at most twice" variant).', 'Starting slow at 0 and overwriting nums[0].'],
    edgeCases: ['All equal', 'All distinct', 'Length 1'],
    variations: [{ title: 'Allow each value at most twice', note: 'Compare with nums[slow − 2] instead.' }, { title: 'Move Zeroes', note: 'Same write pointer with a different keep rule.', problemId: 'move-zeroes' }],
    transfer: { pattern: 'Same-direction write pointer', same: 'slow writes, fast reads.', changes: 'Keep rule: differs from the last kept value.' },
    workspace: {
      javaSignature: 'public int[] removeDuplicates(int[] nums)',
      js: {
        fn: 'removeDuplicates',
        params: ['nums'],
        tests: [
          { args: [[1, 1, 2]], expected: [1, 2] },
          { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], expected: [0, 1, 2, 3, 4] },
          { args: [[7]], expected: [7] },
          { args: [[2, 2, 2]], expected: [2] },
        ],
        reference: `function removeDuplicates(nums) {
  let slow = 1;
  for (let fast = 1; fast < nums.length; fast++) if (nums[fast] !== nums[slow - 1]) nums[slow++] = nums[fast];
  return nums.slice(0, slow);
}`,
      },
    },
  },

  {
    id: 'two-sum-sorted',
    title: 'Two Sum II (Sorted Input)',
    topicId: 'two-pointers',
    level: 'intermediate',
    patterns: ['converging', 'pair-sum'],
    statement: 'Given a **1-indexed** array `numbers` sorted in non-decreasing order, find two numbers that add up to `target` and return their indices `[i, j]` (1-based, `i < j`). Exactly one solution exists. Use O(1) extra space.',
    examples: [
      { input: 'numbers = [2, 7, 11, 15], target = 9', output: '[1, 2]' },
      { input: 'numbers = [2, 3, 4], target = 6', output: '[1, 3]' },
      { input: 'numbers = [-1, 0], target = -1', output: '[1, 2]' },
    ],
    constraints: ['2 ≤ n ≤ 3×10⁴', 'Sorted', 'Exactly one solution'],
    understand: { asking: 'Two positions with the target sum.', input: 'A sorted array.', output: '1-based indices.' },
    thinking: [
      'Brute force ignores the order: O(n²).',
      'Sorted data allows binary search for each complement: O(n log n).',
      'A HashMap works (O(n)) but uses O(n) memory, which the problem forbids.',
      'Converging pointers use the order to discard one element per step: O(n), O(1).',
    ],
    hints: ['Start with the smallest and largest values.', 'If their sum is too small, which value can never be part of the answer?'],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force',
        idea: 'Check all pairs.',
        code: `public int[] twoSum(int[] numbers, int target) {
    for (int i = 0; i < numbers.length; i++)
        for (int j = i + 1; j < numbers.length; j++)
            if (numbers[i] + numbers[j] == target) return new int[] {i + 1, j + 1};
    return new int[] {-1, -1};
}`,
        steps: ['Every pair once.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['Wastes the sorted order'],
        when: 'Never when the input is sorted.',
      },
      {
        id: 'binary',
        name: 'Binary search for each complement',
        idea: 'For each i, binary search target − numbers[i] in i+1..n−1.',
        code: `public int[] twoSum(int[] numbers, int target) {
    for (int i = 0; i < numbers.length; i++) {
        int need = target - numbers[i];
        int lo = i + 1, hi = numbers.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (numbers[mid] == need) return new int[] {i + 1, mid + 1};
            if (numbers[mid] < need) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return new int[] {-1, -1};
}`,
        steps: ['Search only to the right of i so the same element is not used twice.'],
        time: 'O(n log n)',
        space: 'O(1)',
        pros: ['Uses the order', 'Constant memory'],
        cons: ['Slower than two pointers'],
        when: 'When you can only "look up" values, e.g. a sorted API without sequential access.',
      },
      {
        id: 'map',
        name: 'HashMap',
        idea: 'The unsorted Two Sum method.',
        code: `public int[] twoSum(int[] numbers, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int j = 0; j < numbers.length; j++) {
        Integer i = seen.get(target - numbers[j]);
        if (i != null) return new int[] {i + 1, j + 1};
        seen.put(numbers[j], j);
    }
    return new int[] {-1, -1};
}`,
        steps: ['Ignores sortedness entirely.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear time'],
        cons: ['Violates the O(1) space requirement'],
        when: 'Unsorted input.',
      },
      {
        id: 'pointers',
        name: 'Converging two pointers (optimal)',
        idea: 'Move left up when the sum is small, right down when it is large.',
        code: `public int[] twoSum(int[] numbers, int target) {
    int left = 0, right = numbers.length - 1;
    while (left < right) {
        int sum = numbers[left] + numbers[right];
        if (sum == target) return new int[] {left + 1, right + 1};
        if (sum < target) left++;
        else right--;
    }
    return new int[] {-1, -1};
}`,
        steps: ['Each step discards one element that cannot be in the answer.', 'Return 1-based indexes.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Optimal in time and space'],
        cons: ['Requires sorted input'],
        when: 'Sorted input (the case here).',
      },
    ],
    whyItWorks: 'Invariant: the answer pair stays within [left, right]. When the sum is too small, numbers[left] cannot pair with any remaining element (numbers[right] is the largest), so discarding it keeps the invariant; symmetrically for too large.',
    mistakes: ['Returning 0-based indexes.', 'Using HashMap when O(1) space is required.'],
    edgeCases: ['Negative numbers', 'Duplicates forming the answer', 'Answer at the extremes'],
    variations: [{ title: '3Sum', note: 'Fix one element and run this on the rest.', problemId: 'three-sum' }, { title: 'Two Sum (unsorted)', note: 'Use a HashMap.', problemId: 'two-sum' }],
    transfer: { pattern: 'Converging pair', same: 'Sorted + discard rule.', changes: 'Output format only.' },
    workspace: {
      javaSignature: 'public int[] twoSum(int[] numbers, int target)',
      js: {
        fn: 'twoSum',
        params: ['numbers', 'target'],
        tests: [
          { args: [[2, 7, 11, 15], 9], expected: [1, 2] },
          { args: [[2, 3, 4], 6], expected: [1, 3] },
          { args: [[-1, 0], -1], expected: [1, 2] },
          { args: [[1, 2, 3, 4, 4, 9, 56, 90], 8], expected: [4, 5] },
        ],
        reference: `function twoSum(numbers, target) {
  let l = 0, r = numbers.length - 1;
  while (l < r) { const s = numbers[l] + numbers[r]; if (s === target) return [l + 1, r + 1]; if (s < target) l++; else r--; }
  return [-1, -1];
}`,
      },
    },
  },

  {
    id: 'squares-sorted',
    title: 'Squares of a Sorted Array',
    topicId: 'two-pointers',
    level: 'intermediate',
    patterns: ['converging', 'fill-from-back'],
    statement: 'Given `nums` sorted in non-decreasing order (it may contain negatives), return the squares of each number, **sorted** in non-decreasing order, in O(n).',
    examples: [
      { input: 'nums = [-4, -1, 0, 3, 10]', output: '[0, 1, 9, 16, 100]' },
      { input: 'nums = [-7, -3, 2, 3, 11]', output: '[4, 9, 9, 49, 121]' },
    ],
    constraints: ['1 ≤ n ≤ 10⁴', 'Sorted'],
    understand: { asking: 'Sorted squares.', input: 'Sorted ints, possibly negative.', output: 'Sorted squares.' },
    thinking: ['Squaring then sorting is O(n log n).', 'The largest square is always at one of the two ends (largest absolute value). Fill the result from the back by comparing the ends.'],
    hints: ['Where is the largest square located?', 'Build the output from its last index backwards.'],
    solutions: [
      {
        id: 'sort',
        name: 'Square, then sort',
        idea: 'Direct.',
        code: `public int[] sortedSquares(int[] nums) {
    int[] out = new int[nums.length];
    for (int i = 0; i < nums.length; i++) out[i] = nums[i] * nums[i];
    Arrays.sort(out);
    return out;
}`,
        steps: ['Negatives make the squares unsorted, so sort.'],
        time: 'O(n log n)',
        space: 'O(n)',
        pros: ['Obvious'],
        cons: ['Ignores the input order'],
        when: 'Quick solution.',
      },
      {
        id: 'pointers',
        name: 'Two pointers, fill from the back',
        idea: 'Place the larger end-square at the current last free slot.',
        code: `public int[] sortedSquares(int[] nums) {
    int n = nums.length;
    int[] out = new int[n];
    int l = 0, r = n - 1;
    for (int k = n - 1; k >= 0; k--) {
        if (Math.abs(nums[l]) > Math.abs(nums[r])) {
            out[k] = nums[l] * nums[l];
            l++;
        } else {
            out[k] = nums[r] * nums[r];
            r--;
        }
    }
    return out;
}`,
        steps: ['Values with large absolute value sit at the ends of a sorted array.', 'Each step places one square, so n steps.'],
        time: 'O(n)',
        space: 'O(n) for the output',
        pros: ['Linear'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'In a sorted array, |nums[i]| decreases from the left end towards zero and increases towards the right end, so the remaining maximum square is always at l or r.',
    mistakes: ['Filling from the front (the smallest square can be in the middle).', 'Comparing values instead of absolute values.'],
    edgeCases: ['All negative', 'All positive', 'Zeros'],
    variations: [{ title: 'Merge two sorted arrays', note: 'Same "compare heads, take one" logic.' }],
    transfer: { pattern: 'Converging with output', same: 'Compare ends.', changes: 'Write results from the back.' },
    workspace: {
      javaSignature: 'public int[] sortedSquares(int[] nums)',
      js: {
        fn: 'sortedSquares',
        params: ['nums'],
        tests: [
          { args: [[-4, -1, 0, 3, 10]], expected: [0, 1, 9, 16, 100] },
          { args: [[-7, -3, 2, 3, 11]], expected: [4, 9, 9, 49, 121] },
          { args: [[-3, -2, -1]], expected: [1, 4, 9] },
          { args: [[5]], expected: [25] },
        ],
        reference: `function sortedSquares(nums) {
  const n = nums.length, out = new Array(n); let l = 0, r = n - 1;
  for (let k = n - 1; k >= 0; k--) { if (Math.abs(nums[l]) > Math.abs(nums[r])) { out[k] = nums[l] * nums[l]; l++; } else { out[k] = nums[r] * nums[r]; r--; } }
  return out;
}`,
      },
    },
  },

  {
    id: 'container-water',
    title: 'Container With Most Water',
    topicId: 'two-pointers',
    level: 'advanced',
    patterns: ['converging', 'greedy'],
    statement: '`height[i]` is the height of a vertical line at x = i. Choose two lines that, with the x-axis, form a container holding the **most water**. Return that area: `min(height[i], height[j]) × (j − i)`.',
    examples: [
      { input: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]', output: '49', explain: 'Lines at 1 (8) and 8 (7): min(8, 7) × 7 = 49.' },
      { input: 'height = [1, 1]', output: '1' },
    ],
    constraints: ['2 ≤ n ≤ 10⁵', '0 ≤ height[i] ≤ 10⁴'],
    understand: { asking: 'Maximise min(h[i], h[j]) × (j − i).', input: 'Heights.', output: 'Max area.' },
    thinking: [
      'Brute force tries all pairs: O(n²).',
      'Start with the widest container (both ends). To find a larger area with a smaller width, the height must increase.',
      'The shorter line limits the height. Any container that keeps the shorter line and is narrower is worse, so that line can be discarded. Move the shorter side inward.',
    ],
    hints: ['Start with the widest possible container.', 'Which of the two lines is limiting the area?', 'Can any narrower container that keeps the shorter line be better?'],
    solutions: [
      {
        id: 'brute',
        name: 'All pairs',
        idea: 'Compute every area.',
        code: `public int maxArea(int[] height) {
    int best = 0;
    for (int i = 0; i < height.length; i++)
        for (int j = i + 1; j < height.length; j++)
            best = Math.max(best, Math.min(height[i], height[j]) * (j - i));
    return best;
}`,
        steps: ['n(n−1)/2 areas.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Correct by construction'],
        cons: ['Too slow for 10⁵'],
        when: 'Verification.',
      },
      {
        id: 'pointers',
        name: 'Converging pointers: move the shorter side',
        idea: 'Shrink from the side that limits the height.',
        code: `public int maxArea(int[] height) {
    int l = 0, r = height.length - 1, best = 0;
    while (l < r) {
        int area = Math.min(height[l], height[r]) * (r - l);
        best = Math.max(best, area);
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}`,
        steps: ['Compute the area of the current pair.', 'Discard the shorter line: no narrower container using it can be larger.'],
        dryrun: {
          code: `int l = 0, r = height.length - 1, best = 0;
while (l < r) {
    int area = Math.min(height[l], height[r]) * (r - l);
    best = Math.max(best, area);
    if (height[l] < height[r]) l++;
    else r--;
}`,
          steps: [
            { line: 3, note: 'l = 0 (1), r = 8 (7): area = 1 × 8 = 8.', vars: { l: 0, r: 8, area: 8, best: 8 }, array: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], highlight: [0, 8], pointers: { l: 0, r: 8 } } },
            { line: 5, note: '1 < 7 → l++. The line of height 1 is done.', vars: { l: 1, r: 8, best: 8 }, array: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], dim: [0], pointers: { l: 1, r: 8 } } },
            { line: 3, note: 'l = 1 (8), r = 8 (7): area = 7 × 7 = 49. best = 49.', vars: { l: 1, r: 8, area: 49, best: 49 }, array: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], ok: [1, 8], pointers: { l: 1, r: 8 } } },
            { line: 6, note: '8 ≥ 7 → r--.', vars: { l: 1, r: 7, best: 49 }, array: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], dim: [0, 8], pointers: { l: 1, r: 7 } } },
            { line: 3, note: 'Areas from here: 3×6 = 18, 8×5 = 40, 4×4 = 16, 5×3 = 15, 2×2 = 4, 6×1 = 6. None beat 49.', vars: { best: 49 }, array: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], dim: [0, 8] } },
            { line: 2, note: 'Pointers meet. Return 49.', vars: { best: 49 }, output: '49' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Linear'],
        cons: ['The correctness argument is subtle'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Suppose height[l] ≤ height[r]. Every container (l, k) with k < r has width < r − l and height ≤ height[l], so its area ≤ the area just computed. All those pairs can be skipped by discarding l. Repeating this never skips the optimum.',
    mistakes: ['Moving the taller side.', 'Using height × width without min.'],
    edgeCases: ['Two lines', 'Equal heights', 'Zero heights'],
    variations: [{ title: 'Trapping Rain Water', note: 'Two pointers with running max on each side (different formula).' }],
    transfer: { pattern: 'Converging greedy', same: 'Start wide, shrink.', changes: 'Discard the limiting side instead of comparing to a target.' },
    workspace: {
      javaSignature: 'public int maxArea(int[] height)',
      js: {
        fn: 'maxArea',
        params: ['height'],
        tests: [
          { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
          { args: [[1, 1]], expected: 1 },
          { args: [[4, 3, 2, 1, 4]], expected: 16 },
          { args: [[1, 2, 1]], expected: 2 },
        ],
        reference: `function maxArea(h) {
  let l = 0, r = h.length - 1, best = 0;
  while (l < r) { best = Math.max(best, Math.min(h[l], h[r]) * (r - l)); if (h[l] < h[r]) l++; else r--; }
  return best;
}`,
      },
    },
  },

  {
    id: 'three-sum',
    title: '3Sum',
    topicId: 'two-pointers',
    level: 'advanced',
    patterns: ['sort', 'fix-one-two-pointers'],
    statement: 'Return all **unique** triplets `[a, b, c]` from `nums` with `a + b + c = 0`. The result must not contain duplicate triplets (order of triplets and of numbers inside them does not matter).',
    examples: [
      { input: 'nums = [-1, 0, 1, 2, -1, -4]', output: '[[-1, -1, 2], [-1, 0, 1]]' },
      { input: 'nums = [0, 1, 1]', output: '[]' },
      { input: 'nums = [0, 0, 0]', output: '[[0, 0, 0]]' },
    ],
    constraints: ['3 ≤ n ≤ 3000', '-10⁵ ≤ nums[i] ≤ 10⁵'],
    understand: { asking: 'All distinct value-triplets summing to 0.', input: 'Unsorted ints with duplicates.', output: 'A list of triplets.' },
    thinking: [
      'Three nested loops plus a set of sorted triplets: O(n³).',
      'Sort first. Fix the smallest element a = nums[i]; then find pairs in nums[i+1..] that sum to −a with converging pointers.',
      'Duplicates: skip i when nums[i] == nums[i−1]; after finding a triplet, move both pointers past equal values.',
    ],
    hints: ['Reduce it to a problem you know: fix one number.', 'Sort so you can use two pointers and skip duplicates easily.', 'Skip equal values both for i and after each found pair.'],
    solutions: [
      {
        id: 'brute',
        name: 'Three loops + set',
        idea: 'Try every triplet; store sorted triplets in a set.',
        code: `public List<List<Integer>> threeSum(int[] nums) {
    Set<List<Integer>> found = new HashSet<>();
    int n = nums.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (nums[i] + nums[j] + nums[k] == 0) {
                    List<Integer> t = Arrays.asList(nums[i], nums[j], nums[k]);
                    Collections.sort(t);
                    found.add(t);
                }
    return new ArrayList<>(found);
}`,
        steps: ['Sorting each triplet makes equal triplets identical for the set.'],
        time: 'O(n³)',
        space: 'O(answer)',
        pros: ['Simple'],
        cons: ['2.7×10¹⁰ operations at n = 3000'],
        when: 'Tiny inputs only.',
      },
      {
        id: 'hash',
        name: 'Fix one + HashSet two-sum',
        idea: 'For each i, solve two-sum on the rest with a set.',
        code: `public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    Set<List<Integer>> found = new HashSet<>();
    for (int i = 0; i < nums.length; i++) {
        Set<Integer> seen = new HashSet<>();
        for (int j = i + 1; j < nums.length; j++) {
            int need = -nums[i] - nums[j];
            if (seen.contains(need)) found.add(Arrays.asList(nums[i], need, nums[j]));
            seen.add(nums[j]);
        }
    }
    return new ArrayList<>(found);
}`,
        steps: ['Sorting makes each triplet come out in sorted order, so the set removes duplicates.'],
        time: 'O(n²)',
        space: 'O(n) per i',
        pros: ['Reuses Two Sum'],
        cons: ['Extra memory and hashing overhead'],
        when: 'When you think in HashMap patterns first.',
      },
      {
        id: 'pointers',
        name: 'Sort + fix one + two pointers (optimal)',
        idea: 'Converging pair search for −nums[i], skipping duplicates.',
        code: `public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;   // same first value
        if (nums[i] > 0) break;                           // all remaining are positive
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                while (l < r && nums[l] == nums[l + 1]) l++;
                while (l < r && nums[r] == nums[r - 1]) r--;
                l++;
                r--;
            }
        }
    }
    return res;
}`,
        steps: ['Sorting enables both two pointers and duplicate skipping.', 'Skip a repeated first value; after a match, skip repeated second/third values.', 'Early break: if nums[i] > 0, no triplet can sum to 0.'],
        time: 'O(n²)',
        space: 'O(1) extra (excluding output and sort)',
        pros: ['No hashing', 'Duplicates handled by structure'],
        cons: ['Careful duplicate logic'],
        when: 'Default interview answer.',
      },
    ],
    whyItWorks: 'After sorting, each unique triplet is found exactly once: with its first value at the first index i holding that value, and the converging search finding every pair summing to −nums[i] (the two-sum invariant), with skips preventing repeats.',
    mistakes: ['Forgetting to skip duplicates (repeated triplets).', 'Skipping duplicates of i by comparing with nums[i + 1] (misses triplets like [-1, -1, 2]).', 'Not moving pointers after a match (infinite loop).'],
    edgeCases: ['All zeros', 'No solution', 'Many duplicates'],
    variations: [{ title: '3Sum Closest', note: 'Track the sum with the smallest |sum − target|.' }, { title: '4Sum', note: 'Fix two values, then two pointers: O(n³).' }],
    transfer: { pattern: 'Fix one + two pointers', same: 'Two Sum II on a sorted suffix.', changes: 'Outer loop and duplicate skipping.' },
    workspace: {
      javaSignature: 'public List<List<Integer>> threeSum(int[] nums)',
      js: {
        fn: 'threeSum',
        params: ['nums'],
        compare: 'groups',
        tests: [
          { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
          { args: [[0, 1, 1]], expected: [] },
          { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
          { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
          { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
        ],
        reference: `function threeSum(nums) {
  nums.sort((a, b) => a - b); const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s < 0) l++; else if (s > 0) r--;
      else { res.push([nums[i], nums[l], nums[r]]); while (l < r && nums[l] === nums[l + 1]) l++; while (l < r && nums[r] === nums[r - 1]) r--; l++; r--; }
    }
  }
  return res;
}`,
      },
    },
  },

  {
    id: 'two-sum-closest',
    title: 'Closest Pair Sum',
    topicId: 'two-pointers',
    level: 'intermediate',
    assessmentOnly: true,
    patterns: ['converging'],
    statement: 'Given a **sorted** array `nums` (length ≥ 2) and an integer `target`, return the sum of the pair `nums[i] + nums[j]` (`i < j`) that is **closest** to `target`. If two sums are equally close, return the **smaller** sum.',
    examples: [
      { input: 'nums = [1, 3, 4, 7, 10], target = 15', output: '14', explain: '4 + 10 = 14 and 7 + 10 = 17; 14 is closer.' },
      { input: 'nums = [-5, -2, 0, 3], target = 1', output: '1', explain: '-2 + 3 = 1.' },
      { input: 'nums = [1, 2, 9, 10], target = 11', output: '11' },
    ],
    constraints: ['2 ≤ n ≤ 10⁵', 'Sorted ascending'],
    understand: { asking: 'Minimise |sum − target|, ties → smaller sum.', input: 'Sorted ints.', output: 'A sum.' },
    thinking: ['Converging pointers: same moves as pair sum, but keep the best sum seen.'],
    hints: ['Use the pair-sum pointer rules and track the closest sum.'],
    solutions: [
      {
        id: 'brute',
        name: 'All pairs',
        idea: 'Check every pair.',
        code: `public int closestSum(int[] nums, int target) {
    int best = nums[0] + nums[1];
    for (int i = 0; i < nums.length; i++)
        for (int j = i + 1; j < nums.length; j++) {
            int s = nums[i] + nums[j];
            int d = Math.abs(s - target), bd = Math.abs(best - target);
            if (d < bd || (d == bd && s < best)) best = s;
        }
    return best;
}`,
        steps: ['O(n²).'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['Slow'],
        when: 'Small n.',
      },
      {
        id: 'pointers',
        name: 'Converging pointers',
        idea: 'Move like pair sum, remember the closest sum.',
        code: `public int closestSum(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    int best = nums[l] + nums[r];
    while (l < r) {
        int s = nums[l] + nums[r];
        int d = Math.abs(s - target), bd = Math.abs(best - target);
        if (d < bd || (d == bd && s < best)) best = s;
        if (s == target) return s;
        if (s < target) l++;
        else r--;
    }
    return best;
}`,
        steps: ['Moving the pointer that brings the sum toward the target never skips a closer pair.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Linear'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'If s < target, every pair (l, k) with k < r has an even smaller sum, so it is farther from target than (l, r); discarding l is safe. Symmetric for s > target.',
    mistakes: ['Forgetting the tie rule.', 'Stopping early without an exact match.'],
    edgeCases: ['Exact match exists', 'All negative', 'n = 2'],
    variations: [{ title: '3Sum Closest', note: 'Fix one + this.' }],
    workspace: {
      javaSignature: 'public int closestSum(int[] nums, int target)',
      js: {
        fn: 'closestSum',
        params: ['nums', 'target'],
        tests: [
          { args: [[1, 3, 4, 7, 10], 15], expected: 14 },
          { args: [[-5, -2, 0, 3], 1], expected: 1 },
          { args: [[1, 2, 9, 10], 11], expected: 11 },
          { args: [[1, 4], 100], expected: 5 },
          { args: [[1, 2, 4, 5], 8], expected: 7 },
        ],
        reference: `function closestSum(nums, target) {
  let l = 0, r = nums.length - 1, best = nums[l] + nums[r];
  while (l < r) {
    const s = nums[l] + nums[r], d = Math.abs(s - target), bd = Math.abs(best - target);
    if (d < bd || (d === bd && s < best)) best = s;
    if (s === target) return s;
    if (s < target) l++; else r--;
  }
  return best;
}`,
      },
    },
  },
];
