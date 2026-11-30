export default [
  {
    id: 'bit-at-position',
    title: 'Check, Set, Clear and Toggle a Bit',
    topicId: 'bit-manipulation',
    level: 'basic',
    patterns: ['bit-mask'],
    statement:
      'Given an int `n`, a bit position `i` (0 = least significant) and an operation `op` (`"check"`, `"set"`, `"clear"` or `"toggle"`), return the result: for `"check"` return `1` if bit i is set, otherwise `0`; for the others return the new number.',
    examples: [
      { input: 'n = 10, i = 1, op = "check"', output: '1', explain: '10 = 1010; bit 1 is 1.' },
      { input: 'n = 10, i = 0, op = "set"', output: '11', explain: '1010 → 1011.' },
      { input: 'n = 10, i = 3, op = "clear"', output: '2', explain: '1010 → 0010.' },
      { input: 'n = 10, i = 2, op = "toggle"', output: '14', explain: '1010 → 1110.' },
    ],
    constraints: ['0 ≤ n ≤ 10⁹', '0 ≤ i ≤ 30'],
    understand: { asking: 'Apply one single-bit operation.', input: 'A number, a position, an operation name.', output: 'An int.' },
    thinking: ['Build a mask with only bit i set: `1 << i`.', 'Pick the operator whose truth table does what you want to that bit and leaves the others unchanged.'],
    hints: ['Which number has only bit i set?', 'OR forces a 1, AND with 0 forces a 0, XOR with 1 flips.'],
    solutions: [
      {
        id: 'arith',
        name: 'Arithmetic with powers of two',
        idea: 'Read bit i as (n / 2ⁱ) % 2, then add or subtract 2ⁱ.',
        code: `public int bitOp(int n, int i, String op) {
    int p = (int) Math.pow(2, i);
    int bit = (n / p) % 2;
    switch (op) {
        case "check": return bit;
        case "set": return bit == 1 ? n : n + p;
        case "clear": return bit == 1 ? n - p : n;
        default: return bit == 1 ? n - p : n + p;
    }
}`,
        steps: ['Dividing by 2ⁱ shifts bit i to position 0; % 2 reads it.'],
        time: 'O(1)',
        space: 'O(1)',
        pros: ['No bitwise operators needed'],
        cons: ['Floating-point pow, more branches, does not extend to negative numbers'],
        when: 'Only to see the arithmetic meaning of a bit.',
      },
      {
        id: 'mask',
        name: 'Bit masks',
        idea: 'Combine n with `1 << i` using &, |, ^.',
        code: `public int bitOp(int n, int i, String op) {
    int mask = 1 << i;
    switch (op) {
        case "check": return (n & mask) != 0 ? 1 : 0;
        case "set": return n | mask;
        case "clear": return n & ~mask;
        default: return n ^ mask;
    }
}`,
        steps: ['check: AND isolates bit i.', 'set: OR forces it to 1.', 'clear: AND with ~mask forces it to 0.', 'toggle: XOR flips it.'],
        dryrun: {
          code: `int mask = 1 << i;
// check:  (n & mask) != 0
// set:    n | mask
// clear:  n & ~mask
// toggle: n ^ mask`,
          steps: [
            { line: 1, note: 'n = 10, i = 2. mask = 1 << 2 = 100₂ = 4.', bits: { rows: [{ label: 'n', value: 10 }, { label: 'mask', value: 4, hl: [2] }], width: 4 } },
            { line: 2, note: 'check: 1010 & 0100 = 0000 → bit 2 is not set.', bits: { rows: [{ label: 'n', value: 10 }, { label: 'mask', value: 4 }, { label: 'n & mask', value: 0, hl: [2] }], width: 4 } },
            { line: 3, note: 'set: 1010 | 0100 = 1110 = 14.', bits: { rows: [{ label: 'n', value: 10 }, { label: 'mask', value: 4 }, { label: 'n | mask', value: 14, hl: [2] }], width: 4 } },
            { line: 4, note: 'clear: ~mask = …1011; 1010 & 1011 = 1010 = 10 (bit 2 was already 0).', bits: { rows: [{ label: 'n', value: 10 }, { label: '~mask (low 4 bits)', value: 11 }, { label: 'n & ~mask', value: 10, hl: [2] }], width: 4 } },
            { line: 5, note: 'toggle: 1010 ^ 0100 = 1110 = 14.', bits: { rows: [{ label: 'n', value: 10 }, { label: 'mask', value: 4 }, { label: 'n ^ mask', value: 14, hl: [2] }], width: 4 }, output: '14' },
          ],
        },
        time: 'O(1)',
        space: 'O(1)',
        pros: ['Exact, fast, works for negatives'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'The mask has a 1 only at position i. For every other position the mask bit is 0, and x & 1 = x, x | 0 = x, x ^ 0 = x leave those bits unchanged; only bit i is affected.',
    mistakes: ['`(n & mask) == 1` (only works for i = 0).', 'Clearing with `n & mask` (keeps only bit i).', 'Using `^` to set a bit (flips it off if it was already on).'],
    edgeCases: ['i = 0', 'Bit already set / already clear', 'n = 0'],
    variations: [{ title: 'Check whether a number is even', note: 'Bit 0: `(n & 1) == 0`.' }],
    transfer: { pattern: 'Bit masks', same: 'Mask + operator.', changes: 'The operator decides the effect.' },
    workspace: {
      javaSignature: 'public int bitOp(int n, int i, String op)',
      js: {
        fn: 'bitOp',
        params: ['n', 'i', 'op'],
        tests: [
          { args: [10, 1, 'check'], expected: 1 },
          { args: [10, 2, 'check'], expected: 0 },
          { args: [10, 0, 'set'], expected: 11 },
          { args: [10, 3, 'clear'], expected: 2 },
          { args: [10, 2, 'toggle'], expected: 14 },
          { args: [10, 1, 'toggle'], expected: 8 },
          { args: [0, 5, 'set'], expected: 32 },
        ],
        reference: `function bitOp(n, i, op) {
  const m = 1 << i;
  if (op === 'check') return (n & m) !== 0 ? 1 : 0;
  if (op === 'set') return n | m;
  if (op === 'clear') return n & ~m;
  return n ^ m;
}`,
      },
    },
  },

  {
    id: 'power-of-two',
    title: 'Power of Two',
    topicId: 'bit-manipulation',
    level: 'basic',
    patterns: ['n-and-n-minus-1'],
    statement: 'Return `true` if the integer `n` is a power of two (`n = 2ᵏ` for some k ≥ 0).',
    examples: [
      { input: 'n = 1', output: 'true', explain: '2⁰.' },
      { input: 'n = 16', output: 'true' },
      { input: 'n = 6', output: 'false' },
      { input: 'n = 0', output: 'false' },
    ],
    constraints: ['-2³¹ ≤ n ≤ 2³¹ − 1'],
    understand: { asking: 'Is n exactly 1, 2, 4, 8, …?', input: 'Any int, including 0 and negatives.', output: 'A boolean.' },
    thinking: [
      'Repeated division: keep dividing by 2 while even; a power of two ends at 1.',
      'In binary, a power of two has **exactly one** 1-bit. `n & (n − 1)` removes the lowest 1-bit, so the result is 0 exactly when there was one bit.',
      'Guard against n ≤ 0.',
    ],
    hints: ['Write 1, 2, 4, 8, 16 in binary. What do they have in common?', 'What does n & (n − 1) do to the lowest set bit?'],
    solutions: [
      {
        id: 'divide',
        name: 'Repeated division',
        idea: 'Divide by 2 while even.',
        code: `public boolean isPowerOfTwo(int n) {
    if (n <= 0) return false;
    while (n % 2 == 0) n /= 2;
    return n == 1;
}`,
        steps: ['Any odd factor other than 1 leaves n > 1 at the end.'],
        time: 'O(log n)',
        space: 'O(1)',
        pros: ['Easy to explain'],
        cons: ['Loops up to 31 times'],
        when: 'When bitwise tricks are not allowed.',
      },
      {
        id: 'bits',
        name: 'n & (n − 1)',
        idea: 'Exactly one set bit ⇔ removing the lowest set bit gives 0.',
        code: `public boolean isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}`,
        steps: ['For n = 8 (1000): n − 1 = 0111, and 1000 & 0111 = 0.', 'For n = 6 (0110): n − 1 = 0101, and 0110 & 0101 = 0100 ≠ 0.'],
        time: 'O(1)',
        space: 'O(1)',
        pros: ['Constant time', 'One line'],
        cons: ['Needs the n > 0 guard'],
        when: 'Default.',
      },
      {
        id: 'bitcount',
        name: 'Integer.bitCount',
        idea: 'Count the 1-bits; a positive power of two has exactly one.',
        code: `public boolean isPowerOfTwo(int n) {
    return n > 0 && Integer.bitCount(n) == 1;
}`,
        steps: ['bitCount is a library popcount.'],
        time: 'O(1)',
        space: 'O(1)',
        pros: ['Most readable'],
        cons: ['Hides the reasoning'],
        when: 'Production code.',
      },
    ],
    whyItWorks: 'Positive powers of two are exactly the positive numbers with a single 1-bit; n & (n − 1) is zero exactly when n has at most one 1-bit, and n > 0 rules out zero (no bits) and negatives.',
    mistakes: ['Forgetting n > 0 (0 and Integer.MIN_VALUE would pass).', 'Writing `n & (n - 1) == 0` without parentheses (does not compile).'],
    edgeCases: ['n = 0', 'n = 1', 'Negative n', 'n = 2³⁰'],
    variations: [{ title: 'Power of four', note: 'Power of two whose single bit is at an even position: `(n & 0x55555555) != 0`.' }],
    transfer: { pattern: 'Clear lowest bit', same: '`n & (n - 1)`.', changes: 'Used once as a test.' },
    workspace: {
      javaSignature: 'public boolean isPowerOfTwo(int n)',
      js: {
        fn: 'isPowerOfTwo',
        params: ['n'],
        tests: [
          { args: [1], expected: true },
          { args: [16], expected: true },
          { args: [6], expected: false },
          { args: [0], expected: false },
          { args: [-8], expected: false },
          { args: [1073741824], expected: true },
        ],
        reference: `function isPowerOfTwo(n) { return n > 0 && (n & (n - 1)) === 0; }`,
      },
    },
  },

  {
    id: 'count-set-bits',
    title: 'Count Set Bits',
    topicId: 'bit-manipulation',
    level: 'intermediate',
    patterns: ['n-and-n-minus-1', 'shift-and-mask'],
    statement: 'Return the number of `1` bits in the 32-bit two\'s complement representation of `n` (its "Hamming weight"). Negative numbers count their sign-extended bits.',
    examples: [
      { input: 'n = 11', output: '3', explain: '1011.' },
      { input: 'n = 128', output: '1' },
      { input: 'n = -1', output: '32', explain: 'All 32 bits are 1.' },
    ],
    constraints: ['-2³¹ ≤ n ≤ 2³¹ − 1'],
    understand: { asking: 'Popcount of a 32-bit int.', input: 'Any int.', output: '0..32.' },
    thinking: ['Check every bit: shift right and test bit 0, 32 times. Use `>>>` so negatives terminate.', 'Faster: `n &= n − 1` removes one 1-bit per iteration, so the loop runs only as many times as there are 1-bits.'],
    hints: ['How do you read bit 0?', 'Why could `n >>= 1` loop forever for negative n?', 'Try n & (n − 1) and count how many times until 0.'],
    solutions: [
      {
        id: 'shift',
        name: 'Check each of the 32 bits',
        idea: 'Test bit 0, then unsigned-shift right.',
        code: `public int countBits(int n) {
    int count = 0;
    for (int i = 0; i < 32; i++) {
        count += n & 1;
        n >>>= 1;
    }
    return count;
}`,
        steps: ['`n & 1` is the current lowest bit.', '`>>>` brings zeros in, so the loop is safe for negatives (a fixed 32 iterations here anyway).'],
        time: 'O(32)',
        space: 'O(1)',
        pros: ['Straightforward'],
        cons: ['Always 32 iterations'],
        when: 'Simple and safe.',
      },
      {
        id: 'kernighan',
        name: "Brian Kernighan's n & (n − 1)",
        idea: 'Remove the lowest 1-bit until n is 0.',
        code: `public int countBits(int n) {
    int count = 0;
    while (n != 0) {
        n &= n - 1;
        count++;
    }
    return count;
}`,
        steps: ['Each iteration removes exactly one 1-bit.', 'Works for negatives too: the sign bit is eventually removed.'],
        time: 'O(number of 1-bits) ≤ 32',
        space: 'O(1)',
        pros: ['Fewer iterations for sparse numbers'],
        cons: ['Needs the n & (n − 1) insight'],
        when: 'When numbers have few set bits.',
      },
      {
        id: 'library',
        name: 'Integer.bitCount',
        idea: 'Use the built-in popcount.',
        code: `public int countBits(int n) {
    return Integer.bitCount(n);
}`,
        steps: ['The JVM often maps this to a single CPU instruction.'],
        time: 'O(1)',
        space: 'O(1)',
        pros: ['Fastest, clearest'],
        cons: ['Not acceptable when the point is to implement it'],
        when: 'Real code.',
      },
    ],
    whyItWorks: 'n − 1 flips the lowest 1-bit to 0 and the zeros below it to 1; AND with n then clears exactly that one bit and keeps all higher bits. So the loop counts the 1-bits.',
    mistakes: ['Using `>>` with a `while (n != 0)` loop: negative numbers never reach 0.', 'Forgetting that ints are 32 bits for negative input.'],
    edgeCases: ['0 → 0', '-1 → 32', 'Integer.MIN_VALUE → 1'],
    variations: [{ title: 'Counting bits for 0..n', note: 'DP: bits[i] = bits[i >> 1] + (i & 1).' }, { title: 'Hamming distance', note: 'Count set bits of x ^ y.' }],
    transfer: { pattern: 'Clear lowest bit', same: '`n & (n - 1)`.', changes: 'Repeated in a loop to count.' },
    workspace: {
      javaSignature: 'public int countBits(int n)',
      js: {
        fn: 'countBits',
        params: ['n'],
        tests: [
          { args: [11], expected: 3 },
          { args: [128], expected: 1 },
          { args: [-1], expected: 32 },
          { args: [0], expected: 0 },
          { args: [-2147483648], expected: 1 },
          { args: [2147483647], expected: 31 },
        ],
        reference: `function countBits(n) { let c = 0; while (n !== 0) { n &= n - 1; c++; } return c; }`,
      },
    },
  },

  {
    id: 'single-number',
    title: 'Single Number',
    topicId: 'bit-manipulation',
    level: 'intermediate',
    patterns: ['xor-cancellation', 'frequency-counting'],
    statement: 'In a non-empty array, **every element appears exactly twice except one**, which appears once. Find that single element using O(1) extra space.',
    examples: [
      { input: 'nums = [2, 2, 1]', output: '1' },
      { input: 'nums = [4, 1, 2, 1, 2]', output: '4' },
      { input: 'nums = [-3]', output: '-3' },
    ],
    constraints: ['1 ≤ n ≤ 3×10⁴', '-3×10⁴ ≤ nums[i] ≤ 3×10⁴', 'Every element appears twice except one'],
    understand: { asking: 'The unpaired value.', input: 'Pairs plus one single value.', output: 'The single value.' },
    thinking: [
      'Counting with a map works but uses O(n) memory.',
      'Sorting puts pairs together; the single one breaks the pattern. O(n log n).',
      'The guarantee "everything else appears exactly twice" is exactly what XOR cancellation needs: XOR everything.',
    ],
    hints: ['What is x ^ x? What is x ^ 0?', 'Does the order of XOR operations matter?'],
    solutions: [
      {
        id: 'map',
        name: 'HashMap counts',
        idea: 'Count occurrences; return the value with count 1.',
        code: `public int singleNumber(int[] nums) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum);
    for (Map.Entry<Integer, Integer> e : count.entrySet()) {
        if (e.getValue() == 1) return e.getKey();
    }
    return 0;
}`,
        steps: ['General frequency counting.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Works for any count pattern'],
        cons: ['Violates O(1) space'],
        when: 'When the guarantee is weaker (e.g. counts vary).',
      },
      {
        id: 'set',
        name: 'HashSet add/remove',
        idea: 'Add on first sight, remove on second; one value remains.',
        code: `public int singleNumber(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) {
        if (!set.remove(x)) set.add(x);
    }
    return set.iterator().next();
}`,
        steps: ['Pairs enter and leave; the single value stays.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['A neat "toggle" idea, the set version of XOR'],
        cons: ['Still O(n) space'],
        when: 'To understand XOR intuitively.',
      },
      {
        id: 'sort',
        name: 'Sort and check pairs',
        idea: 'After sorting, pairs occupy positions (0,1), (2,3), …; the first broken pair reveals the single.',
        code: `public int singleNumber(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    for (int i = 0; i < a.length - 1; i += 2) {
        if (a[i] != a[i + 1]) return a[i];
    }
    return a[a.length - 1];
}`,
        steps: ['If no pair breaks, the single is the last element.'],
        time: 'O(n log n)',
        space: 'O(n) (clone)',
        pros: ['No hashing'],
        cons: ['Slower'],
        when: 'When modifying/sorting is natural anyway.',
      },
      {
        id: 'xor',
        name: 'XOR everything (optimal)',
        idea: 'Pairs cancel to 0; the single value remains.',
        code: `public int singleNumber(int[] nums) {
    int x = 0;
    for (int v : nums) x ^= v;
    return x;
}`,
        steps: ['x ^ x = 0, x ^ 0 = x, and XOR is order-independent.', 'Valid because every other value appears an **even** number of times (exactly twice).'],
        dryrun: {
          code: `int x = 0;
for (int v : nums) x ^= v;
return x;`,
          steps: [
            { line: 1, note: 'nums = [4, 1, 2, 1, 2].', vars: { x: 0 }, bits: { rows: [{ label: 'x', value: 0 }], width: 4 } },
            { line: 2, note: 'x ^= 4 → 0100.', vars: { v: 4, x: 4 }, bits: { rows: [{ label: 'x', value: 4 }], width: 4 } },
            { line: 2, note: 'x ^= 1 → 0101 (5).', vars: { v: 1, x: 5 }, bits: { rows: [{ label: 'x', value: 5 }], width: 4 } },
            { line: 2, note: 'x ^= 2 → 0111 (7).', vars: { v: 2, x: 7 }, bits: { rows: [{ label: 'x', value: 7 }], width: 4 } },
            { line: 2, note: 'x ^= 1 → 0110 (6): bit 0 flips back, the 1s cancelled.', vars: { v: 1, x: 6 }, bits: { rows: [{ label: 'x', value: 6, hl: [0] }], width: 4 } },
            { line: 3, note: 'x ^= 2 → 0100 (4): the 2s cancelled. Return 4.', vars: { v: 2, x: 4 }, bits: { rows: [{ label: 'x', value: 4, hl: [1] }], width: 4 }, output: '4' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Meets O(1) space', 'Very fast'],
        cons: ['Only valid with the "everything else exactly twice" guarantee'],
        when: 'Exactly this guarantee. If another value could appear 3 times, use counting.',
      },
    ],
    whyItWorks: 'XOR is associative and commutative, so the total equals (a ^ a) ^ (b ^ b) ^ … ^ single = 0 ^ … ^ 0 ^ single = single.',
    mistakes: ['Using XOR when values may appear three times.', 'Initialising x to something other than 0.'],
    edgeCases: ['Single-element array', 'Negative single value', 'Single value is 0'],
    variations: [{ title: 'Every other element appears three times', note: 'Count each bit modulo 3.' }, { title: 'Two single numbers', note: 'XOR all, split by a set bit of the result, XOR each group.' }, { title: 'Find the Duplicate Number', note: 'XOR with 1..n−1 as well.', problemId: 'find-duplicate-number' }],
    transfer: { pattern: 'XOR cancellation', same: 'Pairs vanish.', changes: '—' },
    workspace: {
      javaSignature: 'public int singleNumber(int[] nums)',
      js: {
        fn: 'singleNumber',
        params: ['nums'],
        tests: [
          { args: [[2, 2, 1]], expected: 1 },
          { args: [[4, 1, 2, 1, 2]], expected: 4 },
          { args: [[-3]], expected: -3 },
          { args: [[0, 7, 7]], expected: 0 },
          { args: [[5, -5, 5]], expected: -5 },
        ],
        reference: `function singleNumber(nums) { let x = 0; for (const v of nums) x ^= v; return x; }`,
      },
    },
  },

  {
    id: 'missing-number',
    title: 'Missing Number',
    topicId: 'bit-manipulation',
    level: 'intermediate',
    patterns: ['xor-cancellation', 'math'],
    statement: '`nums` contains `n` **distinct** numbers taken from the range `0..n`. Exactly one number in that range is missing. Return it.',
    examples: [
      { input: 'nums = [3, 0, 1]', output: '2' },
      { input: 'nums = [0, 1]', output: '2' },
      { input: 'nums = [9, 6, 4, 2, 3, 5, 7, 0, 1]', output: '8' },
    ],
    constraints: ['1 ≤ n ≤ 10⁴', 'Distinct values in 0..n'],
    understand: { asking: 'Which of 0..n is absent?', input: 'n distinct numbers.', output: 'One number.' },
    thinking: [
      'A set or a boolean array marks what is present: O(n) space.',
      'Sum formula: 0 + 1 + … + n = n(n+1)/2. Subtract the actual sum.',
      'XOR: XOR all indexes 0..n with all values. Every present value pairs with its index value and cancels; the missing value has no partner in nums and survives.',
    ],
    hints: ['What would the array contain if nothing were missing?', 'Compare "expected" with "actual" using a sum, or using XOR.'],
    solutions: [
      {
        id: 'set',
        name: 'HashSet',
        idea: 'Insert all values, then test 0..n.',
        code: `public int missingNumber(int[] nums) {
    Set<Integer> present = new HashSet<>();
    for (int x : nums) present.add(x);
    for (int v = 0; v <= nums.length; v++) {
        if (!present.contains(v)) return v;
    }
    return -1;
}`,
        steps: ['Membership test for each candidate.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Works even if more than one were missing (returns the smallest)'],
        cons: ['O(n) memory'],
        when: 'Weaker guarantees.',
      },
      {
        id: 'sum',
        name: 'Gauss sum',
        idea: 'Expected sum minus actual sum.',
        code: `public int missingNumber(int[] nums) {
    int n = nums.length;
    long expected = (long) n * (n + 1) / 2;
    long actual = 0;
    for (int x : nums) actual += x;
    return (int) (expected - actual);
}`,
        steps: ['Use long to avoid overflow for large n.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Simple maths'],
        cons: ['Overflow risk if you forget long'],
        when: 'Default when overflow is handled.',
      },
      {
        id: 'xor',
        name: 'XOR indexes and values',
        idea: 'x = (0 ^ 1 ^ … ^ n) ^ (all values).',
        code: `public int missingNumber(int[] nums) {
    int x = nums.length;              // include n itself
    for (int i = 0; i < nums.length; i++) {
        x ^= i ^ nums[i];
    }
    return x;
}`,
        steps: ['Starting from n covers the top of the range 0..n.', 'Each present value v meets index value v somewhere and cancels.'],
        dryrun: {
          code: `int x = nums.length;
for (int i = 0; i < nums.length; i++) {
    x ^= i ^ nums[i];
}
return x;`,
          steps: [
            { line: 1, note: 'nums = [3, 0, 1], n = 3. Start x = 3.', vars: { x: 3 }, array: { values: [3, 0, 1] } },
            { line: 3, note: 'i = 0: x ^= 0 ^ 3 → 3 ^ 3 = 0.', vars: { i: 0, x: 0 }, array: { values: [3, 0, 1], highlight: [0] } },
            { line: 3, note: 'i = 1: x ^= 1 ^ 0 → 0 ^ 1 = 1.', vars: { i: 1, x: 1 }, array: { values: [3, 0, 1], highlight: [1] } },
            { line: 3, note: 'i = 2: x ^= 2 ^ 1 → 1 ^ 3 = 2.', vars: { i: 2, x: 2 }, array: { values: [3, 0, 1], highlight: [2] } },
            { line: 5, note: 'Return 2: indexes/n contributed {0,1,2,3}, values {3,0,1}; only 2 is unpaired.', vars: { x: 2 }, output: '2' },
          ],
        },
        time: 'O(n)',
        space: 'O(1)',
        pros: ['No overflow possible'],
        cons: ['Valid only with distinct values and exactly one missing'],
        when: 'When the constraints match exactly.',
      },
    ],
    whyItWorks: 'Over the combined list {0..n} ∪ nums, every present value appears twice and the missing value once; XOR cancels the pairs.',
    mistakes: ['Forgetting to include n in the XOR or the sum.', 'int overflow in the sum version.'],
    edgeCases: ['Missing 0', 'Missing n', 'n = 1'],
    variations: [{ title: 'Find the Duplicate Number', note: 'Same cancellation, one value doubled.', problemId: 'find-duplicate-number' }, { title: 'Find the Added Letter', note: 'XOR characters of two strings.' }],
    transfer: { pattern: 'XOR cancellation', same: 'Pairs vanish.', changes: 'The partners come from the index range 0..n.' },
    workspace: {
      javaSignature: 'public int missingNumber(int[] nums)',
      js: {
        fn: 'missingNumber',
        params: ['nums'],
        tests: [
          { args: [[3, 0, 1]], expected: 2 },
          { args: [[0, 1]], expected: 2 },
          { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
          { args: [[1]], expected: 0 },
        ],
        reference: `function missingNumber(nums) { let x = nums.length; nums.forEach((v, i) => { x ^= i ^ v; }); return x; }`,
      },
    },
  },

  {
    id: 'subsets-bitmask',
    title: 'All Subsets with Bitmasks',
    topicId: 'bit-manipulation',
    level: 'advanced',
    patterns: ['bitmask-enumeration'],
    statement: 'Given an array of **distinct** integers `nums` (length ≤ 12), return all possible subsets (the power set). Order does not matter.',
    examples: [
      { input: 'nums = [1, 2, 3]', output: '[[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]' },
      { input: 'nums = [0]', output: '[[], [0]]' },
    ],
    constraints: ['1 ≤ nums.length ≤ 12', 'Distinct values'],
    understand: { asking: 'Every combination of taking/not taking each element.', input: 'Distinct ints.', output: '2ⁿ lists.' },
    thinking: [
      'Each element is either in or out: n yes/no choices, 2ⁿ subsets.',
      'An n-bit number is exactly a list of n yes/no choices. So every mask from 0 to 2ⁿ − 1 describes one subset: bit i = 1 means "take nums[i]".',
      'Valid only because n is small: 2¹² = 4096 masks.',
    ],
    hints: ['How many subsets are there?', 'Can a number from 0 to 2ⁿ − 1 encode one subset?', 'Use `(mask >> i) & 1` to decide about nums[i].'],
    solutions: [
      {
        id: 'iterative',
        name: 'Iterative doubling',
        idea: 'Start with [[]]; for each number, copy every existing subset and add the number.',
        code: `public List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    res.add(new ArrayList<>());
    for (int x : nums) {
        int size = res.size();
        for (int k = 0; k < size; k++) {
            List<Integer> next = new ArrayList<>(res.get(k));
            next.add(x);
            res.add(next);
        }
    }
    return res;
}`,
        steps: ['Each new element doubles the number of subsets.'],
        time: 'O(n · 2ⁿ)',
        space: 'O(n · 2ⁿ) output',
        pros: ['No bits needed'],
        cons: ['—'],
        when: 'When you prefer list building.',
      },
      {
        id: 'bitmask',
        name: 'Bitmask enumeration',
        idea: 'mask from 0 to 2ⁿ − 1; bit i says whether nums[i] is taken.',
        code: `public List<List<Integer>> subsets(int[] nums) {
    int n = nums.length;
    List<List<Integer>> res = new ArrayList<>();
    for (int mask = 0; mask < (1 << n); mask++) {
        List<Integer> subset = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (((mask >> i) & 1) == 1) subset.add(nums[i]);
        }
        res.add(subset);
    }
    return res;
}`,
        steps: ['`1 << n` = 2ⁿ masks.', 'Test bit i of mask to include nums[i].'],
        dryrun: {
          code: `for (int mask = 0; mask < (1 << n); mask++) {
    List<Integer> subset = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        if (((mask >> i) & 1) == 1) subset.add(nums[i]);
    }
    res.add(subset);
}`,
          steps: [
            { line: 1, note: 'nums = [1, 2, 3], n = 3 → masks 0..7. mask = 000 → [].', vars: { mask: 0 }, bits: { rows: [{ label: 'mask', value: 0 }], width: 3 } },
            { line: 4, note: 'mask = 001 → bit 0 set → [1].', vars: { mask: 1 }, bits: { rows: [{ label: 'mask', value: 1, hl: [0] }], width: 3 } },
            { line: 4, note: 'mask = 011 → bits 0, 1 → [1, 2].', vars: { mask: 3 }, bits: { rows: [{ label: 'mask', value: 3, hl: [0, 1] }], width: 3 } },
            { line: 4, note: 'mask = 101 → bits 0, 2 → [1, 3].', vars: { mask: 5 }, bits: { rows: [{ label: 'mask', value: 5, hl: [0, 2] }], width: 3 } },
            { line: 6, note: 'mask = 111 → [1, 2, 3]. All 8 subsets generated, each exactly once.', vars: { mask: 7 }, bits: { rows: [{ label: 'mask', value: 7, hl: [0, 1, 2] }], width: 3 }, output: '8 subsets' },
          ],
        },
        time: 'O(n · 2ⁿ)',
        space: 'O(n · 2ⁿ) output',
        pros: ['Direct, no recursion', 'Each mask is an ID for a subset'],
        cons: ['Only for small n (≤ ~20–25)'],
        when: 'Small n; also the basis of bitmask DP.',
      },
    ],
    noAlternatives: null,
    whyItWorks: 'Masks 0..2ⁿ − 1 are in one-to-one correspondence with the subsets of n items (bit i ↔ item i), so enumerating masks enumerates each subset exactly once.',
    mistakes: ['Using `mask <= (1 << n)` (one extra mask).', 'Testing `(mask & i)` instead of bit i.', 'Trying this for n = 40 (2⁴⁰ masks).'],
    edgeCases: ['n = 1', 'Negative numbers in nums'],
    variations: [{ title: 'Subsets with a given sum', note: 'Filter masks by their sum; or use backtracking with pruning.' }, { title: 'Bitmask DP (travelling salesman)', note: 'State = set of visited nodes as a mask (Advanced topics).' }],
    transfer: { pattern: 'Bits as sets', same: 'Check bit i.', changes: 'The number represents a choice of items.' },
    workspace: {
      javaSignature: 'public List<List<Integer>> subsets(int[] nums)',
      js: {
        fn: 'subsets',
        params: ['nums'],
        compare: 'groups',
        tests: [
          { args: [[1, 2, 3]], expected: [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]] },
          { args: [[0]], expected: [[], [0]] },
          { args: [[5, -1]], expected: [[], [5], [-1], [5, -1]] },
        ],
        reference: `function subsets(nums) {
  const n = nums.length, res = [];
  for (let m = 0; m < (1 << n); m++) { const s = []; for (let i = 0; i < n; i++) if ((m >> i) & 1) s.push(nums[i]); res.push(s); }
  return res;
}`,
      },
    },
  },

  {
    id: 'hamming-distance',
    title: 'Hamming Distance',
    topicId: 'bit-manipulation',
    level: 'basic',
    assessmentOnly: true,
    patterns: ['xor', 'count-bits'],
    statement: 'The Hamming distance between two integers is the number of bit positions where their bits **differ**. Given non-negative `x` and `y`, return it.',
    examples: [
      { input: 'x = 1, y = 4', output: '2', explain: '0001 vs 0100 differ at bits 0 and 2.' },
      { input: 'x = 3, y = 1', output: '1' },
    ],
    constraints: ['0 ≤ x, y ≤ 2³¹ − 1'],
    understand: { asking: 'Count positions with different bits.', input: 'Two ints.', output: 'A count.' },
    thinking: ['XOR marks exactly the positions where bits differ with a 1. Count the 1s of x ^ y.'],
    hints: ['Which operator produces 1 exactly where two bits differ?'],
    solutions: [
      {
        id: 'compare',
        name: 'Compare bit by bit',
        idea: 'Check each of 31 positions.',
        code: `public int hammingDistance(int x, int y) {
    int count = 0;
    for (int i = 0; i < 31; i++) {
        if (((x >> i) & 1) != ((y >> i) & 1)) count++;
    }
    return count;
}`,
        steps: ['Read bit i of both numbers.'],
        time: 'O(31)',
        space: 'O(1)',
        pros: ['Direct'],
        cons: ['More operations'],
        when: 'Learning.',
      },
      {
        id: 'xor',
        name: 'XOR + count bits',
        idea: 'bitCount(x ^ y).',
        code: `public int hammingDistance(int x, int y) {
    int d = x ^ y, count = 0;
    while (d != 0) {
        d &= d - 1;
        count++;
    }
    return count;
}`,
        steps: ['x ^ y has a 1 exactly where the bits differ.', 'Count the 1s with n & (n − 1).'],
        time: 'O(number of differing bits)',
        space: 'O(1)',
        pros: ['Combines two known patterns'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'XOR yields 1 exactly when two bits differ, so the number of 1s in x ^ y is the number of differing positions.',
    mistakes: ['Using & or | instead of ^.', 'Counting with `>>` on negative values (not an issue here: inputs are non-negative).'],
    edgeCases: ['x == y → 0', 'One of them 0'],
    variations: [{ title: 'Total Hamming distance of an array', note: 'Per bit, ones × zeros.' }],
    workspace: {
      javaSignature: 'public int hammingDistance(int x, int y)',
      js: {
        fn: 'hammingDistance',
        params: ['x', 'y'],
        tests: [
          { args: [1, 4], expected: 2 },
          { args: [3, 1], expected: 1 },
          { args: [7, 7], expected: 0 },
          { args: [0, 2147483647], expected: 31 },
        ],
        reference: `function hammingDistance(x, y) { let d = x ^ y, c = 0; while (d !== 0) { d &= d - 1; c++; } return c; }`,
      },
    },
  },
];
