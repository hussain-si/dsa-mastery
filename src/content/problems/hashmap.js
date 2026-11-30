// HashMap problems. `workspace.js.reference` is executed against `tests` by
// scripts/validate-content.mjs; Java solution code is compile-checked by
// scripts/validate-java.mjs.

export default [
  {
    id: 'most-frequent-char',
    title: 'Most Frequent Character',
    topicId: 'hashmap',
    level: 'basic',
    patterns: ['frequency-counting'],
    statement:
      'Given a non-empty string `s` of lowercase English letters, return the character that appears **most often**. If several characters tie, return the **alphabetically smallest** one.',
    examples: [
      { input: 's = "banana"', output: "'a'", explain: "'a' appears 3 times, more than 'n' (2) and 'b' (1)." },
      { input: 's = "abab"', output: "'a'", explain: "'a' and 'b' both appear twice; 'a' is alphabetically smaller." },
    ],
    constraints: ['1 ≤ s.length ≤ 10⁵', '`s` contains only `a`–`z`'],
    understand: {
      asking: 'Which character has the highest count, with a tie-break rule.',
      input: 'One lowercase string, never empty.',
      output: 'A single `char`.',
    },
    thinking: [
      '"Most often" is a **frequency** question, so count every character first.',
      'Once counts exist, finding the maximum is a simple scan. Apply the tie-break while comparing.',
      'Because the alphabet is fixed (26 letters), an `int[26]` can replace the map.',
    ],
    hints: [
      'First compute how many times each character appears.',
      'Scan the counts and keep the best character so far. Only replace it when a count is **strictly** greater.',
      "If you scan letters from 'a' to 'z', the strictly-greater rule automatically keeps the smallest letter on ties.",
    ],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force: count each character by scanning',
        idea: 'For every position, count how many times that character occurs by scanning the whole string.',
        code: `public char mostFrequent(String s) {
    char best = s.charAt(0);
    int bestCount = 0;
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        int count = 0;
        for (int j = 0; j < s.length(); j++) {
            if (s.charAt(j) == c) count++;
        }
        if (count > bestCount || (count == bestCount && c < best)) {
            best = c;
            bestCount = count;
        }
    }
    return best;
}`,
        steps: ['Pick each character `c`.', 'Scan the string to count `c`.', 'Keep `c` if its count is higher, or equal with a smaller letter.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Very easy to write', 'No extra memory'],
        cons: ['Recounts the same character many times', 'Too slow for n = 10⁵'],
        when: 'Only for tiny inputs, or as a first correct version before optimising.',
      },
      {
        id: 'map',
        name: 'HashMap frequency count',
        idea: 'Count every character once in a map, then pick the best entry.',
        code: `public char mostFrequent(String s) {
    Map<Character, Integer> freq = new HashMap<>();
    for (char c : s.toCharArray()) {
        freq.put(c, freq.getOrDefault(c, 0) + 1);
    }
    char best = s.charAt(0);
    int bestCount = 0;
    for (Map.Entry<Character, Integer> e : freq.entrySet()) {
        char c = e.getKey();
        int count = e.getValue();
        if (count > bestCount || (count == bestCount && c < best)) {
            best = c;
            bestCount = count;
        }
    }
    return best;
}`,
        steps: ['Pass 1: build `freq`.', 'Pass 2: scan entries; keep the highest count, breaking ties by smaller character.', 'HashMap order is not alphabetical, so the tie-break must be explicit.'],
        time: 'O(n)',
        space: 'O(k), k = distinct characters (≤ 26)',
        pros: ['Linear time', 'Works for any character set (Unicode, words)'],
        cons: ['Map overhead compared to an array'],
        when: 'When the set of possible keys is large or unknown.',
      },
      {
        id: 'array',
        name: 'int[26] counts',
        idea: "Map each letter to an index with `c - 'a'` and count in an array.",
        code: `public char mostFrequent(String s) {
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;
    }
    int best = 0;
    for (int i = 1; i < 26; i++) {
        if (count[i] > count[best]) best = i;
    }
    return (char) ('a' + best);
}`,
        steps: [
          "`s.charAt(i) - 'a'` turns 'a'..'z' into 0..25.",
          'Scanning indexes 0→25 with a strictly-greater comparison keeps the smallest letter on ties.',
          "Convert the index back with `(char) ('a' + best)`.",
        ],
        dryrun: {
          code: `int[] count = new int[26];
for (int i = 0; i < s.length(); i++) {
    count[s.charAt(i) - 'a']++;
}
int best = 0;
for (int i = 1; i < 26; i++) {
    if (count[i] > count[best]) best = i;
}
return (char) ('a' + best);`,
          steps: [
            { line: 3, note: "s = \"abab\". i=0: 'a' → count[0] = 1.", vars: { i: 0, "s.charAt(i)": "'a'" }, array: { values: [1, 0], labels: ['a', 'b'], highlight: [0] } },
            { line: 3, note: "i=1: 'b' → count[1] = 1.", vars: { i: 1, "s.charAt(i)": "'b'" }, array: { values: [1, 1], labels: ['a', 'b'], highlight: [1] } },
            { line: 3, note: "i=2: 'a' → count[0] = 2.", vars: { i: 2 }, array: { values: [2, 1], labels: ['a', 'b'], highlight: [0] } },
            { line: 3, note: "i=3: 'b' → count[1] = 2.", vars: { i: 3 }, array: { values: [2, 2], labels: ['a', 'b'], highlight: [1] } },
            { line: 7, note: 'i=1: count[1] = 2 is not > count[0] = 2, so best stays 0. Ties keep the earlier (smaller) letter.', vars: { i: 1, best: 0 }, array: { values: [2, 2], labels: ['a', 'b'], highlight: [0, 1] } },
            { line: 9, note: "All other counts are 0. Return 'a' + 0 = 'a'.", vars: { best: 0 }, output: "'a'" },
          ],
        },
        time: 'O(n)',
        space: 'O(1), fixed 26 counters',
        pros: ['Fastest in practice', 'Tie-break comes for free'],
        cons: ['Only works because the alphabet is small and known'],
        when: 'Lowercase / uppercase letters, digits, or any small fixed range.',
      },
    ],
    whyItWorks:
      'Counting first means every character is examined once. The maximum is then chosen from at most 26 counts. In the array version, scanning in alphabetical order and replacing only on a strictly greater count means the first (smallest) letter with the maximum count wins.',
    mistakes: [
      'Using `>=` in the array scan, which returns the *largest* letter on ties.',
      'Assuming `HashMap` iterates alphabetically.',
      "Forgetting the cast: `'a' + best` is an `int`, so it needs `(char)`.",
    ],
    edgeCases: ['Single character string', 'All characters equal', 'Every character distinct (all counts 1 → return smallest letter)'],
    variations: [
      { title: 'Top k frequent characters', note: 'Same counts, then sort or use a heap.' },
      { title: 'Most frequent word in a sentence', note: 'Same pattern with `HashMap<String, Integer>`; the alphabet is no longer fixed, so use a map.' },
    ],
    transfer: { pattern: 'Frequency counting', same: 'Count once, answer from counts.', changes: 'The "answer" step: max with tie-break.' },
    workspace: {
      javaSignature: 'public char mostFrequent(String s)',
      js: {
        fn: 'mostFrequent',
        params: ['s'],
        tests: [
          { args: ['banana'], expected: 'a' },
          { args: ['abab'], expected: 'a' },
          { args: ['z'], expected: 'z' },
          { args: ['zzyyx'], expected: 'y' },
          { args: ['mississippi'], expected: 'i' },
          { args: ['abcdef'], expected: 'a' },
        ],
        reference: `function mostFrequent(s) {
  const count = new Array(26).fill(0);
  for (const ch of s) count[ch.charCodeAt(0) - 97]++;
  let best = 0;
  for (let i = 1; i < 26; i++) if (count[i] > count[best]) best = i;
  return String.fromCharCode(97 + best);
}`,
      },
    },
  },

  {
    id: 'first-unique-char',
    title: 'First Unique Character',
    topicId: 'hashmap',
    level: 'basic',
    patterns: ['frequency-counting', 'two-pass'],
    statement: 'Given a string `s` of lowercase letters, return the **index** of the first character that appears exactly once. If there is none, return `-1`.',
    examples: [
      { input: 's = "leetcode"', output: '0', explain: "'l' appears once and is first." },
      { input: 's = "loveleetcode"', output: '2', explain: "'l' and 'o' repeat; 'v' at index 2 is the first unique." },
      { input: 's = "aabb"', output: '-1' },
    ],
    constraints: ['1 ≤ s.length ≤ 10⁵', 'Lowercase letters only'],
    understand: {
      asking: 'The position of the earliest character whose total count is 1.',
      input: 'A lowercase string.',
      output: 'An index, or -1.',
    },
    thinking: [
      'Whether a character is unique depends on the **whole** string, so you cannot decide while reading left to right the first time.',
      'So use **two passes**: first count everything, then walk the string again in order and return the first index whose count is 1.',
    ],
    hints: [
      'You cannot know a character is unique until you have seen the entire string.',
      'Count all characters first. Then loop over the string again, in original order.',
    ],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force: check each character against all others',
        idea: 'For each index i, scan the string for another index j with the same character.',
        code: `public int firstUniqChar(String s) {
    for (int i = 0; i < s.length(); i++) {
        boolean repeated = false;
        for (int j = 0; j < s.length(); j++) {
            if (i != j && s.charAt(i) == s.charAt(j)) {
                repeated = true;
                break;
            }
        }
        if (!repeated) return i;
    }
    return -1;
}`,
        steps: ['For each i, search for a duplicate.', 'Return the first i without one.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['Quadratic'],
        when: 'Very short strings only.',
      },
      {
        id: 'map',
        name: 'HashMap, two passes',
        idea: 'Pass 1 counts; pass 2 finds the first index with count 1.',
        code: `public int firstUniqChar(String s) {
    Map<Character, Integer> freq = new HashMap<>();
    for (char c : s.toCharArray()) {
        freq.put(c, freq.getOrDefault(c, 0) + 1);
    }
    for (int i = 0; i < s.length(); i++) {
        if (freq.get(s.charAt(i)) == 1) return i;
    }
    return -1;
}`,
        steps: ['Build counts.', 'Second loop walks in original order, so the first match is the earliest unique character.'],
        dryrun: {
          code: `Map<Character, Integer> freq = new HashMap<>();
for (char c : s.toCharArray()) {
    freq.put(c, freq.getOrDefault(c, 0) + 1);
}
for (int i = 0; i < s.length(); i++) {
    if (freq.get(s.charAt(i)) == 1) return i;
}
return -1;`,
          steps: [
            { line: 3, note: 's = "aabcb". Pass 1 counts every character.', array: { values: ['a', 'a', 'b', 'c', 'b'] }, map: { entries: [['a', 2], ['b', 2], ['c', 1]] } },
            { line: 6, note: "Pass 2, i = 0: 'a' has count 2. Not unique.", vars: { i: 0 }, array: { values: ['a', 'a', 'b', 'c', 'b'], highlight: [0] }, map: { entries: [['a', 2], ['b', 2], ['c', 1]] } },
            { line: 6, note: "i = 1: 'a' again, count 2.", vars: { i: 1 }, array: { values: ['a', 'a', 'b', 'c', 'b'], highlight: [1] }, map: { entries: [['a', 2], ['b', 2], ['c', 1]] } },
            { line: 6, note: "i = 2: 'b' has count 2.", vars: { i: 2 }, array: { values: ['a', 'a', 'b', 'c', 'b'], highlight: [2] }, map: { entries: [['a', 2], ['b', 2], ['c', 1]] } },
            { line: 6, note: "i = 3: 'c' has count 1. Return 3.", vars: { i: 3 }, array: { values: ['a', 'a', 'b', 'c', 'b'], highlight: [3] }, map: { entries: [['a', 2], ['b', 2], ['c', 1]], changed: 'c' }, output: '3' },
          ],
        },
        time: 'O(n)',
        space: 'O(1), at most 26 keys',
        pros: ['Linear', 'Works for any character set'],
        cons: ['Two passes (still O(n))'],
        when: 'General strings.',
      },
      {
        id: 'array',
        name: 'int[26], two passes',
        idea: 'Same algorithm with an array instead of a map.',
        code: `public int firstUniqChar(String s) {
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) count[s.charAt(i) - 'a']++;
    for (int i = 0; i < s.length(); i++) {
        if (count[s.charAt(i) - 'a'] == 1) return i;
    }
    return -1;
}`,
        steps: ['Identical logic; the index replaces the map key.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Fastest constant factor'],
        cons: ['Requires a small known alphabet'],
        when: 'Lowercase letters, as given.',
      },
    ],
    whyItWorks:
      'Uniqueness is a property of the whole string, so it must be computed before deciding. The second pass visits indexes in increasing order, so the first index that satisfies count == 1 is by definition the first unique character.',
    mistakes: ['Iterating over the map in pass 2. Map order is not string order.', 'Returning the character instead of the index.', 'Forgetting the -1 case.'],
    edgeCases: ['Length 1 → 0', 'All characters repeated → -1', 'Unique character at the very end'],
    variations: [
      { title: 'First unique number in an array', note: 'Same two-pass pattern with `HashMap<Integer, Integer>`.' },
      { title: 'First unique character in a stream', note: 'Needs a count map plus an ordered queue of candidates.' },
    ],
    transfer: { pattern: 'Frequency counting', same: 'Pass 1 builds counts.', changes: 'Pass 2 preserves original order to find the *first* match.' },
    workspace: {
      javaSignature: 'public int firstUniqChar(String s)',
      js: {
        fn: 'firstUniqChar',
        params: ['s'],
        tests: [
          { args: ['leetcode'], expected: 0 },
          { args: ['loveleetcode'], expected: 2 },
          { args: ['aabb'], expected: -1 },
          { args: ['z'], expected: 0 },
          { args: ['aabcb'], expected: 3 },
          { args: ['abcabd'], expected: 2 },
        ],
        reference: `function firstUniqChar(s) {
  const count = new Map();
  for (const c of s) count.set(c, (count.get(c) || 0) + 1);
  for (let i = 0; i < s.length; i++) if (count.get(s[i]) === 1) return i;
  return -1;
}`,
      },
    },
  },

  {
    id: 'two-sum',
    title: 'Two Sum',
    topicId: 'hashmap',
    level: 'intermediate',
    patterns: ['complement-lookup', 'hashmap'],
    statement:
      'Given an integer array `nums` and an integer `target`, return the indices `[i, j]` (with `i < j`) of the two numbers that add up to `target`. Exactly one valid pair exists, and you may not use the same element twice.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explain: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explain: '2 + 4 = 6. Index 0 (value 3) cannot be used twice.' },
      { input: 'nums = [3, 3], target = 6', output: '[0, 1]' },
    ],
    constraints: ['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i], target ≤ 10⁹', 'Exactly one answer exists'],
    understand: {
      asking: 'Find two *different positions* whose values sum to the target.',
      input: 'An unsorted array that may contain duplicates and negatives.',
      output: 'Two indices in increasing order.',
    },
    thinking: [
      'Brute force: try every pair `(i, j)`. That is n(n-1)/2 pairs: O(n²).',
      'Rewrite the condition: `nums[i] + nums[j] = target` means `nums[i] = target - nums[j]`. For each `j`, we are **searching** for a specific value among earlier elements.',
      'A search inside a loop is the signal for a HashMap: store earlier values with their indexes, and the search becomes O(1).',
    ],
    hints: [
      'For a fixed `nums[j]`, which exact value would complete the pair?',
      'Keep a map from value → index of the numbers you have already passed.',
      'Check the map for the complement **before** inserting the current number.',
    ],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force: try every pair',
        idea: 'Two nested loops check every pair once.',
        code: `public int[] twoSum(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == target) {
                return new int[] {i, j};
            }
        }
    }
    return new int[] {-1, -1};
}`,
        steps: ['Outer loop picks the first element.', 'Inner loop starts at `i + 1`, so an element is never paired with itself and each pair is checked once.', 'Return as soon as the sum matches.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['No extra memory', 'Obviously correct'],
        cons: ['About 5×10⁷ pair checks for n = 10⁴, which is too slow under strict limits'],
        when: 'Small n, or when memory is extremely limited.',
      },
      {
        id: 'sort',
        name: 'Sort + two pointers',
        idea: 'Sort (value, index) pairs, then move two pointers inward based on the sum.',
        code: `public int[] twoSum(int[] nums, int target) {
    int n = nums.length;
    int[][] pairs = new int[n][2];
    for (int i = 0; i < n; i++) {
        pairs[i][0] = nums[i];
        pairs[i][1] = i;
    }
    Arrays.sort(pairs, (a, b) -> Integer.compare(a[0], b[0]));
    int left = 0, right = n - 1;
    while (left < right) {
        long sum = (long) pairs[left][0] + pairs[right][0];
        if (sum == target) {
            int i = pairs[left][1], j = pairs[right][1];
            return new int[] {Math.min(i, j), Math.max(i, j)};
        } else if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    return new int[] {-1, -1};
}`,
        steps: [
          'Sorting destroys original positions, so keep each value together with its index.',
          'If the sum is too small, only moving `left` right can increase it; if too large, move `right` left.',
          'Use `long` for the sum, because two values near 10⁹ overflow `int`.',
        ],
        time: 'O(n log n)',
        space: 'O(n) for the pairs array',
        pros: ['No hashing', 'Same idea solves 3Sum'],
        cons: ['Slower than hashing', 'Extra bookkeeping for indices'],
        when: 'When the input is already sorted (then no extra array is needed: see Two Sum II), or as a building block for 3Sum.',
      },
      {
        id: 'map',
        name: 'HashMap one pass (optimal)',
        idea: 'For each element, look up its complement among earlier elements, then record the element.',
        code: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int j = 0; j < nums.length; j++) {
        int need = target - nums[j];
        if (seen.containsKey(need)) {
            return new int[] {seen.get(need), j};
        }
        seen.put(nums[j], j);
    }
    return new int[] {-1, -1};
}`,
        steps: [
          '`need` is the value that would complete the pair with `nums[j]`.',
          'If `need` was seen earlier, its stored index and `j` are the answer, already in increasing order.',
          'Otherwise, remember `nums[j] → j` for later elements.',
          'Checking **before** inserting prevents an element from pairing with itself (e.g. `target = 6`, `nums[j] = 3`).',
        ],
        dryrun: {
          code: `Map<Integer, Integer> seen = new HashMap<>();
for (int j = 0; j < nums.length; j++) {
    int need = target - nums[j];
    if (seen.containsKey(need)) {
        return new int[] {seen.get(need), j};
    }
    seen.put(nums[j], j);
}`,
          steps: [
            { line: 1, note: 'nums = [3, 2, 4], target = 6. Start with an empty map.', array: { values: [3, 2, 4] }, map: { entries: [] } },
            { line: 3, note: 'j = 0, nums[0] = 3 → need = 6 - 3 = 3.', vars: { j: 0, need: 3 }, array: { values: [3, 2, 4], highlight: [0], pointers: { j: 0 } }, map: { entries: [] } },
            { line: 7, note: 'The map is empty, so 3 is not found. (Had we inserted 3 first, we would wrongly pair index 0 with itself.) Store 3 → 0.', vars: { j: 0, need: 3 }, array: { values: [3, 2, 4], highlight: [0], pointers: { j: 0 } }, map: { entries: [[3, 0]], added: 3 } },
            { line: 3, note: 'j = 1, nums[1] = 2 → need = 4.', vars: { j: 1, need: 4 }, array: { values: [3, 2, 4], highlight: [1], pointers: { j: 1 } }, map: { entries: [[3, 0]] } },
            { line: 7, note: '4 is not in the map. Store 2 → 1.', vars: { j: 1, need: 4 }, array: { values: [3, 2, 4], highlight: [1], pointers: { j: 1 } }, map: { entries: [[2, 1], [3, 0]], added: 2 } },
            { line: 3, note: 'j = 2, nums[2] = 4 → need = 2.', vars: { j: 2, need: 2 }, array: { values: [3, 2, 4], highlight: [2], pointers: { j: 2 } }, map: { entries: [[2, 1], [3, 0]] } },
            { line: 5, note: '2 is in the map at index 1. Return [1, 2].', vars: { j: 2, need: 2 }, array: { values: [3, 2, 4], ok: [1, 2], pointers: { j: 2 } }, map: { entries: [[2, 1], [3, 0]], changed: 2 }, output: '[1, 2]' },
          ],
        },
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear time', 'Single pass', 'Indices come out in order naturally'],
        cons: ['O(n) extra memory'],
        when: 'Default choice for unsorted input.',
      },
    ],
    whyItWorks:
      'Every valid pair (i, j) with i < j is discovered exactly when the loop reaches j: at that moment nums[i] is already in the map, and need = target - nums[j] = nums[i]. Because we check before inserting nums[j], index j can never match itself.',
    mistakes: [
      'Inserting before checking, which pairs an element with itself when nums[j] * 2 == target.',
      'Storing index → value instead of value → index; you look up by value.',
      'Returning values instead of indices.',
      'Overflow in the sorted version when adding two large ints.',
    ],
    edgeCases: ['Duplicates forming the answer: [3, 3], target 6', 'Negative numbers', 'Answer uses the last element'],
    variations: [
      { title: 'Two Sum II (sorted input)', note: 'Two pointers give O(1) extra space.', problemId: 'two-sum-sorted' },
      { title: 'Count pairs with sum k', note: 'Store counts instead of indexes and add counts instead of returning.' },
      { title: '3Sum', note: 'Fix one element, then run Two Sum on the rest.', problemId: 'three-sum' },
    ],
    transfer: { pattern: 'Complement lookup', same: 'One pass, search earlier values in O(1).', changes: 'What you search for: `target - x`.' },
    workspace: {
      javaSignature: 'public int[] twoSum(int[] nums, int target)',
      js: {
        fn: 'twoSum',
        params: ['nums', 'target'],
        tests: [
          { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
          { args: [[3, 2, 4], 6], expected: [1, 2] },
          { args: [[3, 3], 6], expected: [0, 1] },
          { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
          { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
          { args: [[1, 5, 9, 14], 23], expected: [2, 3] },
        ],
        reference: `function twoSum(nums, target) {
  const seen = new Map();
  for (let j = 0; j < nums.length; j++) {
    const need = target - nums[j];
    if (seen.has(need)) return [seen.get(need), j];
    seen.set(nums[j], j);
  }
  return [-1, -1];
}`,
      },
    },
  },

  {
    id: 'majority-element',
    title: 'Majority Element',
    topicId: 'hashmap',
    level: 'intermediate',
    patterns: ['frequency-counting', 'voting', 'bit-counting'],
    statement: 'Given an array `nums` of size `n`, return the **majority element**: the value that appears **more than ⌊n / 2⌋ times**. A majority element is guaranteed to exist.',
    examples: [
      { input: 'nums = [3, 2, 3]', output: '3' },
      { input: 'nums = [2, 2, 1, 1, 1, 2, 2]', output: '2', explain: '2 appears 4 times; 4 > 7 / 2.' },
    ],
    constraints: ['1 ≤ n ≤ 5×10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹', 'The majority element always exists'],
    understand: {
      asking: 'Which value occurs more than half the time.',
      input: 'Unsorted integers, possibly negative.',
      output: 'One integer.',
    },
    thinking: [
      'Frequency counting solves it directly: count, then find the count above n/2.',
      'The guarantee "more than half" is a strong property. It enables solutions that use no extra memory: after sorting, the middle element must be the majority; a voting scheme can cancel out all other values.',
    ],
    hints: ['Counting works. Can you return early when a count passes n / 2?', 'If you sorted the array, where must the majority element appear?', 'Pair each majority element with a different element and cancel both. What remains?'],
    solutions: [
      {
        id: 'map',
        name: 'HashMap counting',
        idea: 'Count occurrences; return as soon as a count exceeds n / 2.',
        code: `public int majorityElement(int[] nums) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) {
        int c = count.getOrDefault(x, 0) + 1;
        if (c > nums.length / 2) return x;
        count.put(x, c);
    }
    return -1; // unreachable when a majority exists
}`,
        steps: ['Increment the count of x.', 'The first count to exceed n/2 identifies the majority.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Straightforward', 'Generalises to "elements appearing more than n/3 times" with small changes'],
        cons: ['Extra memory'],
        when: 'Default; clear and fast.',
      },
      {
        id: 'sort',
        name: 'Sort and take the middle',
        idea: 'A value occupying more than half of a sorted array must cover index n / 2.',
        code: `public int majorityElement(int[] nums) {
    Arrays.sort(nums);
    return nums[nums.length / 2];
}`,
        steps: ['After sorting, equal values are contiguous.', 'A block longer than n/2 cannot avoid the middle index.'],
        time: 'O(n log n)',
        space: 'O(log n) for the sort (in place)',
        pros: ['Two lines'],
        cons: ['Slower', 'Modifies the input'],
        when: 'Quick answer when n log n is acceptable.',
      },
      {
        id: 'vote',
        name: 'Boyer–Moore voting (optimal)',
        idea: 'Keep a candidate and a counter: matching values vote +1, others vote −1; when the counter hits 0, pick a new candidate.',
        code: `public int majorityElement(int[] nums) {
    int candidate = 0, votes = 0;
    for (int x : nums) {
        if (votes == 0) candidate = x;
        votes += (x == candidate) ? 1 : -1;
    }
    return candidate;
}`,
        steps: [
          'Each −1 vote cancels one candidate occurrence with one different value.',
          'The majority has more occurrences than all other values combined, so it cannot be fully cancelled.',
          'Without the existence guarantee, a second pass would be needed to verify the candidate.',
        ],
        dryrun: {
          code: `int candidate = 0, votes = 0;
for (int x : nums) {
    if (votes == 0) candidate = x;
    votes += (x == candidate) ? 1 : -1;
}
return candidate;`,
          steps: [
            { line: 3, note: 'nums = [2, 2, 1, 1, 1, 2, 2]. x = 2, votes 0 → candidate = 2, votes = 1.', vars: { x: 2, candidate: 2, votes: 1 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [0] } },
            { line: 4, note: 'x = 2 matches → votes = 2.', vars: { x: 2, candidate: 2, votes: 2 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [1] } },
            { line: 4, note: 'x = 1 differs → votes = 1.', vars: { x: 1, candidate: 2, votes: 1 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [2] } },
            { line: 4, note: 'x = 1 differs → votes = 0. Both 2s are cancelled.', vars: { x: 1, candidate: 2, votes: 0 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [3] } },
            { line: 3, note: 'x = 1 and votes is 0 → candidate = 1, votes = 1.', vars: { x: 1, candidate: 1, votes: 1 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [4] } },
            { line: 4, note: 'x = 2 differs → votes = 0.', vars: { x: 2, candidate: 1, votes: 0 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [5] } },
            { line: 3, note: 'x = 2, votes 0 → candidate = 2, votes = 1. Loop ends; return 2.', vars: { x: 2, candidate: 2, votes: 1 }, array: { values: [2, 2, 1, 1, 1, 2, 2], highlight: [6] }, output: '2' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Linear time, constant memory', 'Elegant'],
        cons: ['Relies on the majority guarantee (or a verification pass)'],
        when: 'When memory matters and a majority is guaranteed.',
      },
      {
        id: 'bits',
        name: 'Bit counting (valid here)',
        idea: 'For each of the 32 bit positions, the majority element\'s bit is the bit that is set in more than n / 2 numbers.',
        code: `public int majorityElement(int[] nums) {
    int result = 0;
    for (int bit = 0; bit < 32; bit++) {
        int ones = 0;
        for (int x : nums) {
            if (((x >> bit) & 1) == 1) ones++;
        }
        if (ones > nums.length / 2) result |= (1 << bit);
    }
    return result;
}`,
        steps: [
          'The majority element appears more than n/2 times, so for every bit position its bit value is held by more than half of the array.',
          'So the majority bit in each column *is* the majority element\'s bit.',
          'Two\'s complement makes this work for negatives too, since bit 31 is treated like any other bit.',
        ],
        time: 'O(32 · n) = O(n)',
        space: 'O(1)',
        pros: ['Constant memory', 'Shows how bitwise reasoning works per column'],
        cons: ['32 passes: slower constant factor than voting'],
        when: 'Valid **only because** a strict majority is guaranteed. Without it, the reconstructed number may not even be in the array.',
      },
    ],
    whyItWorks:
      'Voting: pair up each occurrence of the majority with a different value and delete both. Since the majority has more than n/2 occurrences, at least one survives every cancellation, and the surviving candidate is the majority.',
    mistakes: ['Returning the candidate without verification when the majority is *not* guaranteed.', 'Using `>=` n/2 instead of `>`.', 'Sorting when the caller needs the original order preserved.'],
    edgeCases: ['n = 1', 'All elements equal', 'Negative majority value (bit method must use all 32 bits)'],
    variations: [{ title: 'Elements appearing more than n/3 times', note: 'Voting with two candidates.' }],
    transfer: { pattern: 'Frequency counting → voting', same: 'We still reason about counts.', changes: 'The guarantee lets us keep one running count instead of a whole map.' },
    workspace: {
      javaSignature: 'public int majorityElement(int[] nums)',
      js: {
        fn: 'majorityElement',
        params: ['nums'],
        tests: [
          { args: [[3, 2, 3]], expected: 3 },
          { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
          { args: [[7]], expected: 7 },
          { args: [[-5, -5, 3]], expected: -5 },
          { args: [[1, 1, 1, 2, 3]], expected: 1 },
        ],
        reference: `function majorityElement(nums) {
  let cand = 0, votes = 0;
  for (const x of nums) {
    if (votes === 0) cand = x;
    votes += x === cand ? 1 : -1;
  }
  return cand;
}`,
      },
    },
  },

  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    topicId: 'hashmap',
    level: 'intermediate',
    patterns: ['hashmap-grouping', 'signature-key'],
    statement: 'Given an array of lowercase strings `words`, group the words that are **anagrams** of each other (same letters, same counts, any order). Return the groups in any order; words inside a group may be in any order.',
    examples: [
      { input: 'words = ["eat","tea","tan","ate","nat","bat"]', output: '[["eat","tea","ate"], ["tan","nat"], ["bat"]]' },
      { input: 'words = [""]', output: '[[""]]' },
    ],
    constraints: ['1 ≤ words.length ≤ 10⁴', '0 ≤ words[i].length ≤ 100', 'Lowercase letters'],
    understand: {
      asking: 'Partition words so that each group contains exactly the words with identical letter counts.',
      input: 'A list of words.',
      output: 'A list of lists.',
    },
    thinking: [
      'Comparing every pair of words is O(n²) comparisons. Too slow for 10⁴ words.',
      'Instead, compute a **signature** that is identical for all anagrams and different otherwise. Then group by signature with a `HashMap<String, List<String>>`.',
      'Two good signatures: the word\'s letters **sorted** ("eat" → "aet"), or its **letter counts** ("1#0#0#…").',
    ],
    hints: ['What do "eat", "tea" and "ate" have in common that "tan" does not?', 'Sort the letters of each word. What do anagrams turn into?', 'Use the sorted word as a map key and a list of words as the value.'],
    solutions: [
      {
        id: 'sorted',
        name: 'Sorted-letters key',
        idea: 'Anagrams become the same string when their letters are sorted.',
        code: `public List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        char[] letters = w.toCharArray();
        Arrays.sort(letters);
        String key = new String(letters);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
    }
    return new ArrayList<>(groups.values());
}`,
        steps: [
          'Sort the characters: "tea" → "aet".',
          '`computeIfAbsent` creates an empty list the first time a key appears, then returns it.',
          'All words with the same key land in the same list.',
        ],
        dryrun: {
          code: `Map<String, List<String>> groups = new HashMap<>();
for (String w : words) {
    char[] letters = w.toCharArray();
    Arrays.sort(letters);
    String key = new String(letters);
    groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
}
return new ArrayList<>(groups.values());`,
          steps: [
            { line: 5, note: 'w = "eat" → key "aet". New key: create a list.', vars: { w: '"eat"', key: '"aet"' }, map: { entries: [['aet', '[eat]']], added: 'aet' } },
            { line: 6, note: 'w = "tea" → key "aet". Same key: append.', vars: { w: '"tea"', key: '"aet"' }, map: { entries: [['aet', '[eat, tea]']], changed: 'aet' } },
            { line: 6, note: 'w = "tan" → key "ant". New group.', vars: { w: '"tan"', key: '"ant"' }, map: { entries: [['aet', '[eat, tea]'], ['ant', '[tan]']], added: 'ant' } },
            { line: 6, note: 'w = "ate" → "aet"; w = "nat" → "ant"; w = "bat" → "abt" (new).', vars: { w: '"bat"', key: '"abt"' }, map: { entries: [['aet', '[eat, tea, ate]'], ['ant', '[tan, nat]'], ['abt', '[bat]']], added: 'abt' } },
            { line: 8, note: 'Return the three lists.', output: '[[eat, tea, ate], [tan, nat], [bat]]' },
          ],
        },
        time: 'O(n · k log k), k = max word length',
        space: 'O(n · k)',
        pros: ['Short and readable'],
        cons: ['Sorting each word costs k log k'],
        when: 'Default. Words are short, so k log k is tiny.',
      },
      {
        id: 'count',
        name: 'Letter-count key',
        idea: 'Build a key from the 26 letter counts, which avoids sorting.',
        code: `public List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        int[] count = new int[26];
        for (int i = 0; i < w.length(); i++) count[w.charAt(i) - 'a']++;
        StringBuilder key = new StringBuilder();
        for (int c : count) key.append(c).append('#');
        groups.computeIfAbsent(key.toString(), k -> new ArrayList<>()).add(w);
    }
    return new ArrayList<>(groups.values());
}`,
        steps: ['Count letters in O(k).', 'Join counts with a separator ("1#0#…"). Without the separator, counts like 1,11 and 11,1 would collide.'],
        time: 'O(n · (k + 26))',
        space: 'O(n · k)',
        pros: ['Linear in total characters'],
        cons: ['Longer keys (26 numbers each)'],
        when: 'Very long words, where sorting each word would dominate.',
      },
    ],
    whyItWorks: 'Two words are anagrams exactly when their letter multisets are equal. Both signatures (sorted letters, count vector) encode the multiset uniquely, so equal keys ⇔ anagrams.',
    mistakes: ['Using `letters.toString()` on a char array, which gives an object address, not the letters. Use `new String(letters)`.', 'Building count keys without a separator.', 'Comparing every pair of words (O(n²)).'],
    edgeCases: ['Empty string (key "")', 'Single word', 'No anagrams at all → every group has size 1'],
    variations: [{ title: 'Valid Anagram (two words)', note: 'Same signature idea for just two strings.', problemId: 'valid-anagram' }, { title: 'Group shifted strings ("abc", "bcd")', note: 'Signature = differences between consecutive letters.' }],
    transfer: { pattern: 'Grouping by signature', same: 'HashMap from key → collection.', changes: 'Designing a key that is equal exactly for items in the same group.' },
    workspace: {
      javaSignature: 'public List<List<String>> groupAnagrams(String[] words)',
      js: {
        fn: 'groupAnagrams',
        params: ['words'],
        compare: 'groups',
        tests: [
          { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']] },
          { args: [['']], expected: [['']] },
          { args: [['a']], expected: [['a']] },
          { args: [['ab', 'ba', 'abc', 'cab', 'x']], expected: [['ab', 'ba'], ['abc', 'cab'], ['x']] },
        ],
        reference: `function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
      },
    },
  },

  {
    id: 'subarray-sum-k',
    title: 'Subarray Sum Equals K',
    topicId: 'hashmap',
    level: 'advanced',
    patterns: ['prefix-sum', 'hashmap', 'complement-lookup'],
    statement: 'Given an integer array `nums` (values may be negative) and an integer `k`, return the **number of contiguous subarrays** whose sum equals `k`.',
    examples: [
      { input: 'nums = [1, 1, 1], k = 2', output: '2', explain: '[1,1] starting at index 0 and [1,1] starting at index 1.' },
      { input: 'nums = [1, 2, 3], k = 3', output: '2', explain: '[1, 2] and [3].' },
      { input: 'nums = [1, -1, 0], k = 0', output: '3', explain: '[1, -1], [0], and [1, -1, 0].' },
    ],
    constraints: ['1 ≤ nums.length ≤ 2×10⁴', '-1000 ≤ nums[i] ≤ 1000', '-10⁷ ≤ k ≤ 10⁷'],
    understand: {
      asking: 'How many (start, end) ranges have a total of exactly k.',
      input: 'Integers including negatives and zeros.',
      output: 'A count (not the subarrays themselves).',
    },
    thinking: [
      'Brute force: for every start, extend the end and keep a running sum. O(n²).',
      'Sliding window does **not** work: with negative numbers, growing the window can *decrease* the sum, so there is no rule for when to shrink.',
      'Prefix sums: let `P[j]` = sum of `nums[0..j]`. The sum of `nums[i..j]` is `P[j] - P[i-1]`. We need `P[i-1] = P[j] - k`.',
      'That is Two Sum on prefix sums: at each j, count how many earlier prefixes equal `P[j] - k`. A map from prefix → count answers it in O(1).',
    ],
    hints: [
      'Express the sum of nums[i..j] using two running totals.',
      'At index j you know the current running sum. Which earlier running sum would make a subarray ending at j sum to k?',
      'Initialise the map with `{0: 1}`. It represents the empty prefix, needed for subarrays that start at index 0.',
    ],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force with running sums',
        idea: 'Fix the start, extend the end, maintain the sum incrementally.',
        code: `public int subarraySum(int[] nums, int k) {
    int count = 0;
    for (int start = 0; start < nums.length; start++) {
        int sum = 0;
        for (int end = start; end < nums.length; end++) {
            sum += nums[end];
            if (sum == k) count++;
        }
    }
    return count;
}`,
        steps: ['Each (start, end) pair is one subarray.', 'Reusing the running sum avoids a third loop (a naive version recomputes each sum: O(n³)).'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Simple, handles negatives'],
        cons: ['4×10⁸ steps for n = 2×10⁴, which is too slow'],
        when: 'Small arrays or as a correctness reference.',
      },
      {
        id: 'prefix-map',
        name: 'Prefix sum + HashMap (optimal)',
        idea: 'Count earlier prefix sums equal to `sum - k` while scanning once.',
        code: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> prefixCount = new HashMap<>();
    prefixCount.put(0, 1);
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        count += prefixCount.getOrDefault(sum - k, 0);
        prefixCount.put(sum, prefixCount.getOrDefault(sum, 0) + 1);
    }
    return count;
}`,
        steps: [
          '`sum` is the prefix sum up to the current element.',
          'Every earlier prefix equal to `sum - k` marks a start where the subarray up to here sums to k.',
          'Add those, then record the current prefix for future positions.',
          '`{0: 1}` counts subarrays starting at index 0.',
        ],
        dryrun: {
          code: `Map<Integer, Integer> prefixCount = new HashMap<>();
prefixCount.put(0, 1);
int sum = 0, count = 0;
for (int x : nums) {
    sum += x;
    count += prefixCount.getOrDefault(sum - k, 0);
    prefixCount.put(sum, prefixCount.getOrDefault(sum, 0) + 1);
}
return count;`,
          steps: [
            { line: 2, note: 'nums = [1, 2, 3], k = 3. The empty prefix has sum 0.', vars: { sum: 0, count: 0 }, array: { values: [1, 2, 3] }, map: { entries: [[0, 1]] } },
            { line: 6, note: 'x = 1 → sum = 1. Need 1 - 3 = -2: not present.', vars: { x: 1, sum: 1, 'sum - k': -2, count: 0 }, array: { values: [1, 2, 3], highlight: [0] }, map: { entries: [[0, 1]] } },
            { line: 7, note: 'Record prefix 1.', vars: { sum: 1, count: 0 }, array: { values: [1, 2, 3], highlight: [0] }, map: { entries: [[0, 1], [1, 1]], added: 1 } },
            { line: 6, note: 'x = 2 → sum = 3. Need 3 - 3 = 0: found once → count = 1 (subarray [1, 2]).', vars: { x: 2, sum: 3, 'sum - k': 0, count: 1 }, array: { values: [1, 2, 3], ok: [0, 1] }, map: { entries: [[0, 1], [1, 1]], changed: 0 } },
            { line: 7, note: 'Record prefix 3.', vars: { sum: 3, count: 1 }, map: { entries: [[0, 1], [1, 1], [3, 1]], added: 3 }, array: { values: [1, 2, 3], highlight: [1] } },
            { line: 6, note: 'x = 3 → sum = 6. Need 6 - 3 = 3: found once → count = 2 (subarray [3]).', vars: { x: 3, sum: 6, 'sum - k': 3, count: 2 }, array: { values: [1, 2, 3], ok: [2] }, map: { entries: [[0, 1], [1, 1], [3, 1]], changed: 3 } },
            { line: 9, note: 'Return 2.', vars: { count: 2 }, output: '2' },
          ],
        },
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear', 'Works with negatives and zeros'],
        cons: ['Needs O(n) memory', 'Less intuitive at first'],
        when: 'Counting subarrays with an exact sum, especially with negatives.',
      },
    ],
    whyItWorks:
      'A subarray i..j sums to k exactly when P[j] − P[i−1] = k, i.e. P[i−1] = P[j] − k. When the loop is at j, the map contains the counts of all P[i−1] for i ≤ j (including the empty prefix 0). So adding prefixCount[P[j] − k] counts exactly the valid subarrays ending at j, and summing over all j counts every subarray once.',
    mistakes: [
      'Forgetting `prefixCount.put(0, 1)`, which misses subarrays starting at index 0.',
      'Updating the map **before** reading it (with k = 0 this counts empty subarrays).',
      'Trying a sliding window: it fails with negative numbers.',
    ],
    edgeCases: ['k = 0 with zeros in the array', 'All negative numbers', 'Single element equal to k'],
    variations: [
      { title: 'Longest subarray with sum k', note: 'Store the **first index** of each prefix instead of a count.' },
      { title: 'Subarrays divisible by k', note: 'Key = prefix sum mod k (normalised to be non-negative).' },
      { title: 'Contiguous array (equal 0s and 1s)', note: 'Treat 0 as −1 and look for prefix sums seen before.' },
    ],
    transfer: { pattern: 'Prefix sum + complement lookup', same: 'Same as Two Sum: look up what you need among earlier values.', changes: 'The values are prefix sums, and we count matches.' },
    workspace: {
      javaSignature: 'public int subarraySum(int[] nums, int k)',
      js: {
        fn: 'subarraySum',
        params: ['nums', 'k'],
        tests: [
          { args: [[1, 1, 1], 2], expected: 2 },
          { args: [[1, 2, 3], 3], expected: 2 },
          { args: [[1, -1, 0], 0], expected: 3 },
          { args: [[3], 3], expected: 1 },
          { args: [[-1, -1, 1], 0], expected: 1 },
          { args: [[0, 0, 0], 0], expected: 6 },
        ],
        reference: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}`,
      },
    },
  },

  {
    id: 'count-pairs-sum',
    title: 'Count Pairs With Sum',
    topicId: 'hashmap',
    level: 'intermediate',
    assessmentOnly: true,
    patterns: ['complement-lookup', 'counting'],
    statement: 'Given an integer array `nums` and an integer `k`, return the number of index pairs `(i, j)` with `i < j` such that `nums[i] + nums[j] == k`.',
    examples: [
      { input: 'nums = [1, 5, 7, -1, 5], k = 6', output: '3', explain: 'Index pairs (0,1), (0,4) and (2,3): 1 + 5, 1 + 5 and 7 + (−1).' },
      { input: 'nums = [1, 1, 1, 1], k = 2', output: '6', explain: 'Every pair of the four 1s: 4·3/2 = 6.' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', '-10⁹ ≤ nums[i], k ≤ 10⁹', 'The answer fits in a long, but tests stay within int range'],
    understand: { asking: 'How many pairs, not which pair.', input: 'Unsorted integers with duplicates.', output: 'A count.' },
    thinking: [
      'This is Two Sum, but instead of returning the first pair you count all of them.',
      'Duplicates matter: if 5 appeared three times earlier, the current 1 forms three pairs.',
      'So store **value → count so far** and add the count of the complement before inserting.',
    ],
    hints: ['Relate it to Two Sum.', 'Store counts, not indexes.'],
    solutions: [
      {
        id: 'brute',
        name: 'Brute force',
        idea: 'Check every pair.',
        code: `public int countPairs(int[] nums, int k) {
    int count = 0;
    for (int i = 0; i < nums.length; i++)
        for (int j = i + 1; j < nums.length; j++)
            if (nums[i] + nums[j] == k) count++;
    return count;
}`,
        steps: ['Every pair once.'],
        time: 'O(n²)',
        space: 'O(1)',
        pros: ['Simple'],
        cons: ['Too slow for 10⁵'],
        when: 'Tiny inputs.',
      },
      {
        id: 'map',
        name: 'Complement counts',
        idea: 'For each x, add how many earlier values equal k − x, then record x.',
        code: `public int countPairs(int[] nums, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    int count = 0;
    for (int x : nums) {
        count += seen.getOrDefault(k - x, 0);
        seen.put(x, seen.getOrDefault(x, 0) + 1);
    }
    return count;
}`,
        steps: ['Add matches with earlier elements.', 'Then insert x so later elements can pair with it.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear, handles duplicates'],
        cons: ['Extra memory'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Each pair (i, j) is counted exactly once, at step j, when nums[i] has already been counted in `seen`.',
    mistakes: ['Inserting before counting (self-pairs when 2x = k).', 'Storing a boolean instead of a count, which loses duplicates.'],
    edgeCases: ['All equal values', 'No pairs', 'Negative numbers'],
    variations: [{ title: 'Pairs with difference k', note: 'Look up x − k and x + k.' }],
    workspace: {
      javaSignature: 'public int countPairs(int[] nums, int k)',
      js: {
        fn: 'countPairs',
        params: ['nums', 'k'],
        tests: [
          { args: [[1, 5, 7, -1, 5], 6], expected: 3 },
          { args: [[1, 1, 1, 1], 2], expected: 6 },
          { args: [[1, 2, 3], 10], expected: 0 },
          { args: [[3, 3, 3], 6], expected: 3 },
          { args: [[-2, 2, 0, 0], 0], expected: 2 },
          { args: [[5], 10], expected: 0 },
        ],
        reference: `function countPairs(nums, k) {
  const seen = new Map();
  let count = 0;
  for (const x of nums) {
    count += seen.get(k - x) || 0;
    seen.set(x, (seen.get(x) || 0) + 1);
  }
  return count;
}`,
      },
    },
  },
];
