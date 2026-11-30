export default {
  id: 'bit-manipulation',
  topicId: 'bit-manipulation',
  title: 'Bit Manipulation Basics',
  subtitle: 'Binary numbers, every Java bitwise operator, masks, XOR cancellation, and when bit tricks are actually valid.',
  estimatedMinutes: 80,
  objectives: [
    'Convert between decimal and binary by hand and in Java',
    'Evaluate &, |, ^, ~, <<, >> and >>> bit by bit, including on negative numbers',
    'Check, set, clear and toggle bit i with masks, and explain each expression',
    'Use XOR cancellation and n & (n − 1), and prove why they work',
    'Decide when a bit-manipulation solution is valid for a problem\'s constraints',
  ],
  sections: [
    {
      id: 'binary',
      step: 'concept',
      title: 'Binary numbers from scratch',
      blocks: [
        {
          type: 'text',
          md: `In decimal, each position is worth 10 times the one to its right: 345 = 3×100 + 4×10 + 5×1. **Binary** works the same way with base **2**: each position (a **bit**) is worth twice the one to its right, and each bit is either 0 or 1.

So \`1101\` in binary = 1×8 + 1×4 + 0×2 + 1×1 = **13**. Bit positions are numbered from the right, starting at **0**: bit 0 is worth 1, bit 1 is worth 2, bit i is worth 2ⁱ.`,
        },
        { type: 'viz', name: 'bits' },
        {
          type: 'steps',
          items: [
            '**Binary → decimal:** add the place values of the bits that are 1.',
            '**Decimal → binary:** divide by 2 repeatedly. The remainders, read from the last to the first, are the bits.',
            'Example: 13 → 13/2 = 6 r **1**, 6/2 = 3 r **0**, 3/2 = 1 r **1**, 1/2 = 0 r **1** → read upward: **1101**.',
          ],
        },
        {
          type: 'code',
          title: 'Binary in Java',
          run: 'main',
          code: `System.out.println(Integer.toBinaryString(13));   // decimal -> binary text
System.out.println(Integer.parseInt("1101", 2));   // binary text -> decimal
System.out.println(0b1101);                        // binary literal
System.out.println(Integer.bitCount(13));          // number of 1-bits`,
          output: `1101
13
13
3`,
        },
        { type: 'exercise', id: 'bit-e1' },
        { type: 'exercise', id: 'bit-e2' },
      ],
      exercises: ['bit-e1', 'bit-e2'],
      alt: [
        {
          type: 'text',
          md: 'Think of a row of **light switches**, each labelled with a value: 8, 4, 2, 1. The number shown is the total of the switches that are ON. Turning on 8, 4 and 1 shows 13. Every whole number has exactly one switch pattern, which is its binary form. Bit manipulation is simply flipping and checking these switches.',
        },
      ],
    },
    {
      id: 'why',
      step: 'why',
      title: 'Why bits matter, and how Java stores negatives',
      blocks: [
        {
          type: 'text',
          md: `A Java \`int\` is exactly **32 bits**. Working on bits directly lets you:
- test properties in O(1) (even/odd, power of two),
- store a set of up to 32 (or 64 with \`long\`) yes/no flags in one number (a **bitmask**),
- cancel paired values with XOR, finding an odd-one-out in O(1) extra space.

These are only **valid** when the problem's constraints match the trick. That is a recurring theme of this module.`,
        },
        { type: 'heading', text: "Negative numbers: two's complement" },
        {
          type: 'text',
          md: `Bit 31 is the **sign bit**: 0 for non-negative, 1 for negative. To get \`-x\`, flip every bit of x and add 1: **\`-x == ~x + 1\`**. So \`-1\` is all 32 bits set, and \`Integer.MIN_VALUE\` is 1 followed by 31 zeros. This is why \`~x == -x - 1\`.`,
        },
        {
          type: 'code',
          run: 'main',
          code: `System.out.println(Integer.toBinaryString(-1));
System.out.println(Integer.toBinaryString(-8));
System.out.println(~7 + 1);
System.out.println(Integer.MAX_VALUE + 1 == Integer.MIN_VALUE);`,
          output: `11111111111111111111111111111111
11111111111111111111111111111000
-7
true`,
        },
      ],
    },
    {
      id: 'operators',
      step: 'java',
      title: 'The bitwise operators, bit by bit',
      blocks: [
        {
          type: 'text',
          md: 'Every operator works **column by column** on the bits (shifts move whole rows). Change the numbers below, hover a column to see how it is computed, or turn on **Predict mode** and click the result bits yourself before checking.',
        },
        { type: 'viz', name: 'bit-ops' },
        {
          type: 'table',
          columns: ['Operator', 'Rule per bit', '5 (0101) op 3 (0011)', 'Typical use'],
          rows: [
            ['`&` AND', '1 only if both are 1', '`0001` = 1', 'Test or clear bits (masking)'],
            ['`|` OR', '1 if at least one is 1', '`0111` = 7', 'Set bits'],
            ['`^` XOR', '1 if the bits differ', '`0110` = 6', 'Toggle bits, cancel pairs'],
            ['`~` NOT', 'Flip every bit', '`~5` = −6', 'Build "all except" masks'],
            ['`<<` left shift', 'Move left, fill 0s', '`5 << 1` = 10', 'Multiply by 2ᵏ, build masks `1 << i`'],
            ['`>>` right shift', 'Move right, copy the sign bit', '`5 >> 1` = 2, `-8 >> 1` = −4', 'Divide by 2ᵏ (rounding down)'],
            ['`>>>` unsigned shift', 'Move right, fill 0s', '`-8 >>> 28` = 15', 'Treat the int as unsigned bits'],
          ],
        },
        {
          type: 'code',
          title: 'Each operator in Java',
          run: 'main',
          code: `int a = 5, b = 3;
System.out.println((a & b) + " " + (a | b) + " " + (a ^ b));
System.out.println(~a);
System.out.println((a << 2) + " " + (a >> 1));
System.out.println((-8 >> 1) + " " + (-8 >>> 28));`,
          output: `1 7 6
-6
20 2
-4 15`,
          note: 'Bitwise operators have **lower precedence than ==**. Always parenthesise: `(n & 1) == 0`, never `n & 1 == 0`.',
        },
        { type: 'exercise', id: 'bit-e3' },
        { type: 'exercise', id: 'bit-e4' },
      ],
      exercises: ['bit-e3', 'bit-e4'],
    },
    {
      id: 'masks',
      step: 'examples',
      title: 'Masks: check, set, clear and toggle bit i',
      blocks: [
        {
          type: 'text',
          md: `A **mask** is a number with 1s exactly at the bits you care about. \`1 << i\` has a single 1 at position i. Combining it with n using the right operator touches only that bit:`,
        },
        {
          type: 'table',
          columns: ['Goal', 'Expression', 'Why it works'],
          rows: [
            ['Check bit i', '`(n & (1 << i)) != 0` or `((n >> i) & 1) == 1`', 'AND keeps only bit i; everything else becomes 0'],
            ['Set bit i', '`n | (1 << i)`', 'OR with 1 forces 1; OR with 0 keeps the bit'],
            ['Clear bit i', '`n & ~(1 << i)`', '`~mask` is all 1s except bit i; AND with 0 forces 0'],
            ['Toggle bit i', '`n ^ (1 << i)`', 'XOR with 1 flips; XOR with 0 keeps'],
            ['Lowest set bit', '`n & -n`', '−n = ~n + 1 flips everything above the lowest 1'],
            ['Clear lowest set bit', '`n & (n - 1)`', 'n − 1 flips the lowest 1 and the 0s below it'],
          ],
        },
        {
          type: 'code',
          title: 'Masks in action (n = 10 = 1010)',
          run: 'main',
          code: `int n = 10;                                  // 1010
System.out.println((n & (1 << 1)) != 0);     // is bit 1 set?
System.out.println((n & (1 << 2)) != 0);     // is bit 2 set?
System.out.println(n | (1 << 0));            // set bit 0   -> 1011
System.out.println(n & ~(1 << 3));           // clear bit 3 -> 0010
System.out.println(n ^ (1 << 1));            // toggle bit 1 -> 1000`,
          output: `true
false
11
2
8`,
        },
        { type: 'heading', text: 'Why n & (n − 1) removes the lowest 1-bit' },
        {
          type: 'text',
          md: `Subtracting 1 turns the **lowest 1** into 0 and every 0 below it into 1, and leaves higher bits unchanged. Example: n = 12 = \`1100\`, n − 1 = 11 = \`1011\`. AND: \`1000\` = 8. The lowest 1 is gone, higher bits survive. This gives two classic results:
- **Power of two:** a power of two has exactly one 1-bit, so \`n > 0 && (n & (n - 1)) == 0\`.
- **Count 1-bits:** repeat \`n &= n - 1\` until 0; the number of repetitions is the count (Brian Kernighan's method).`,
        },
        { type: 'exercise', id: 'bit-e5' },
        { type: 'exercise', id: 'bit-e12' },
      ],
      exercises: ['bit-e5', 'bit-e12'],
    },
    {
      id: 'xor',
      step: 'concept',
      title: 'XOR: the cancellation operator',
      blocks: [
        {
          type: 'text',
          md: `Three facts make XOR special:
1. \`x ^ x = 0\` (a value cancels itself)
2. \`x ^ 0 = x\` (0 changes nothing)
3. XOR is **commutative and associative**, so order does not matter.

So if you XOR a list where every value appears an **even** number of times except one value that appears an **odd** number of times, everything cancels except that one value.`,
        },
        {
          type: 'code',
          run: 'main',
          code: `int x = 0;
for (int v : new int[] {4, 1, 2, 1, 2}) x ^= v;
System.out.println(x);`,
          output: '4',
          note: '(4 ^ 1 ^ 2 ^ 1 ^ 2) = 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4.',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Valid only under the right constraints',
          md: 'XOR finds the odd-one-out **only** when every other value appears an even number of times. If values can appear three times, or the counts are arbitrary, XOR returns a meaningless number. Always check the constraints before using it, and mention them when you explain your solution.',
        },
      ],
    },
    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: counting set bits with n & (n − 1)',
      blocks: [
        {
          type: 'dryrun',
          code: `int count = 0;
while (n != 0) {
    n = n & (n - 1);   // remove the lowest 1-bit
    count++;
}
return count;`,
          input: 'n = 44 (101100)',
          steps: [
            { line: 2, note: 'n = 44 = 101100 has three 1-bits.', vars: { n: 44, count: 0 }, bits: { rows: [{ label: 'n', value: 44 }], width: 8 } },
            { line: 3, note: 'n − 1 = 43 = 101011: the lowest 1 (bit 2) became 0 and the bits below became 1. AND keeps only the bits set in both: 101000 = 40.', vars: { n: 40, count: 0 }, bits: { rows: [{ label: 'n', value: 44 }, { label: 'n - 1', value: 43 }, { label: 'n & (n-1)', value: 40, hl: [2] }], width: 8 } },
            { line: 4, note: 'One bit removed: count = 1.', vars: { n: 40, count: 1 }, bits: { rows: [{ label: 'n', value: 40 }], width: 8 } },
            { line: 3, note: 'n = 40 = 101000, n − 1 = 39 = 100111 → AND = 100000 = 32. Bit 3 removed.', vars: { n: 32, count: 2 }, bits: { rows: [{ label: 'n', value: 40 }, { label: 'n - 1', value: 39 }, { label: 'n & (n-1)', value: 32, hl: [3] }], width: 8 } },
            { line: 3, note: 'n = 32 = 100000, n − 1 = 011111 → AND = 0. Bit 5 removed.', vars: { n: 0, count: 3 }, bits: { rows: [{ label: 'n', value: 32 }, { label: 'n - 1', value: 31 }, { label: 'n & (n-1)', value: 0, hl: [5] }], width: 8 } },
            { line: 6, note: 'n is 0. The loop ran once per 1-bit: count = 3. This is O(number of set bits), at most 32 iterations.', vars: { n: 0, count: 3 }, output: '3' },
          ],
        },
      ],
    },
    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'exercise', id: 'bit-e6' },
        { type: 'exercise', id: 'bit-e7' },
        { type: 'exercise', id: 'bit-e8' },
      ],
      exercises: ['bit-e6', 'bit-e7', 'bit-e8'],
    },
    {
      id: 'patterns',
      step: 'pattern',
      title: 'Bit patterns and when they are valid',
      blocks: [
        {
          type: 'table',
          columns: ['Pattern', 'Expression / idea', 'Valid when'],
          rows: [
            ['Even / odd', '`(n & 1) == 0`', 'Always (also for negatives in two\'s complement)'],
            ['Power of two', '`n > 0 && (n & (n - 1)) == 0`', 'Always; the `n > 0` guard excludes 0 and negatives'],
            ['Count 1-bits', '`n &= n - 1` loop, or `Integer.bitCount(n)`', 'Always (use `>>>` if you shift negatives)'],
            ['Odd-one-out', 'XOR everything', 'Every other value appears an even number of times'],
            ['Missing number', 'XOR values with 0..n', 'Exactly one value from 0..n is missing, no duplicates'],
            ['Subsets as masks', 'Loop mask from 0 to 2ⁿ − 1; bit i = "take item i"', 'n is small (≤ ~20): 2ⁿ masks'],
            ['Set of letters', 'Bit (c − \'a\') in an int', 'Alphabet ≤ 32 (int) or ≤ 64 (long)'],
          ],
        },
        {
          type: 'transfer',
          title: 'Transfer: same bit idea, different problems',
          items: [
            { title: 'XOR cancellation → Single Number', problemId: 'single-number', same: 'Pairs cancel.', changes: 'Nothing else: the guarantee is "every other value twice".' },
            { title: 'XOR cancellation → Missing Number', problemId: 'missing-number', same: 'Pairs cancel.', changes: 'XOR the indexes 0..n too, so the missing value has no partner.' },
            { title: 'Clear lowest bit → Power of Two', problemId: 'power-of-two', same: '`n & (n - 1)`.', changes: 'Check it once: zero means exactly one set bit.' },
            { title: 'Check bit i → Subsets with bitmasks', problemId: 'subsets-bitmask', same: '`(mask >> i) & 1`.', changes: 'Interpret each mask as a choice of items.' },
            { title: 'Per-bit counting → Majority Element', problemId: 'majority-element', same: 'Look at each bit position separately.', changes: 'Take the majority bit per column.' },
          ],
        },
        { type: 'exercise', id: 'bit-e9' },
        { type: 'exercise', id: 'bit-e10' },
        { type: 'exercise', id: 'bit-e11' },
      ],
      exercises: ['bit-e9', 'bit-e10', 'bit-e11'],
    },
    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: Single Number',
      blocks: [
        { type: 'text', md: 'Four ways to find the element that appears once when every other element appears twice. Look at how the constraint "every other element appears exactly twice" is what makes the XOR version valid.' },
        { type: 'solutions', problemId: 'single-number' },
      ],
    },
    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [{ type: 'problems', ids: ['bit-at-position', 'power-of-two', 'count-set-bits', 'single-number', 'missing-number', 'subsets-bitmask'] }],
      problems: ['bit-at-position', 'power-of-two', 'count-set-bits', 'single-number', 'missing-number', 'subsets-bitmask'],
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
            'Bit i is worth 2ⁱ. A Java int has 32 bits; bit 31 is the sign bit (two\'s complement: −x = ~x + 1).',
            '`&` tests and clears, `|` sets, `^` toggles and cancels, `~` flips, `<<`/`>>` multiply/divide by powers of 2, `>>>` shifts in zeros.',
            'Masks: check `(n >> i) & 1`, set `n | (1 << i)`, clear `n & ~(1 << i)`, toggle `n ^ (1 << i)`.',
            '`n & (n - 1)` removes the lowest set bit: powers of two and bit counting.',
            'XOR cancellation is valid only when every other value appears an even number of times.',
          ],
        },
        {
          type: 'mistakes',
          items: [
            'Missing parentheses: `n & 1 == 0` does not compile in Java (`==` binds tighter than `&`).',
            '`(n & (1 << i)) == 1`, which is only true for i = 0. Compare with `!= 0` instead.',
            'Using `>>` on negative numbers when you need zeros shifted in (use `>>>`).',
            '`1 << 32` is 1 in Java (shift counts are taken mod 32). Use `1L << k` for longs.',
            'Applying XOR tricks without checking the problem\'s constraints.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'bit-e1',
      type: 'predict',
      level: 'basic',
      title: 'Converting in Java',
      run: 'main',
      code: `System.out.println(Integer.toBinaryString(10));
System.out.println(Integer.parseInt("10110", 2));
System.out.println(0b111);`,
      answer: `1010
22
7`,
      wrong: {
        '0101\n22\n7': 'Binary is written with the highest bit on the left: 10 = 8 + 2 = 1010.',
        '1010\n13\n7': '10110 = 16 + 4 + 2 = 22 (bit positions 4, 2 and 1).',
        '1010\n22\n111': '`0b111` is a binary literal; printing it shows the decimal value 7.',
      },
      hints: ['Place values from the right: 1, 2, 4, 8, 16.'],
      explain: '10 = 8 + 2 → 1010. 10110 = 16 + 4 + 2 = 22. 0b111 = 4 + 2 + 1 = 7.',
    },
    {
      id: 'bit-e2',
      type: 'mcq',
      level: 'basic',
      title: 'Binary to decimal',
      prompt: 'What is binary `100101` in decimal?',
      options: [
        { text: '37', correct: true, feedback: 'Correct: 32 + 4 + 1.' },
        { text: '41', feedback: '41 = 101001. Read the place values from the right: the 1s are at positions 0, 2 and 5.' },
        { text: '100101', feedback: 'That is the binary text itself, not its value.' },
        { text: '19', feedback: '19 = 10011. Count the positions again: six digits means the leftmost bit is worth 32.' },
      ],
      explain: 'Positions with a 1: 5 (32), 2 (4), 0 (1). Sum = 37.',
    },
    {
      id: 'bit-e3',
      type: 'predict',
      level: 'basic',
      title: 'AND, OR, XOR',
      run: 'main',
      code: `int a = 12, b = 10;   // 1100 and 1010
System.out.println(a & b);
System.out.println(a | b);
System.out.println(a ^ b);`,
      answer: `8
14
6`,
      wrong: {
        '8\n14\n2': 'XOR sets the bits where the inputs **differ**: 1100 ^ 1010 = 0110 = 6.',
        '22\n14\n6': '`&` is bitwise AND, not addition: 1100 & 1010 = 1000 = 8.',
        '8\n22\n6': '`|` is bitwise OR: 1100 | 1010 = 1110 = 14.',
      },
      hints: ['Write the two numbers one above the other and apply the rule column by column.'],
      explain: '1100 & 1010 = 1000 (8); 1100 | 1010 = 1110 (14); 1100 ^ 1010 = 0110 (6).',
    },
    {
      id: 'bit-e4',
      type: 'predict',
      level: 'intermediate',
      title: 'NOT and shifts',
      run: 'main',
      code: `System.out.println(~5);
System.out.println(3 << 4);
System.out.println(-16 >> 2);
System.out.println(-16 >>> 28);`,
      answer: `-6
48
-4
15`,
      wrong: {
        '-5\n48\n-4\n15': '~x = −x − 1 in two\'s complement, so ~5 = −6.',
        '-6\n12\n-4\n15': '3 << 4 multiplies by 2⁴ = 16: 48.',
        '-6\n48\n-4\n-1': '`>>>` fills with zeros: the top 4 bits of −16 (all 1s) move to the bottom: 1111 = 15.',
        '-6\n48\n4\n15': '`>>` copies the sign bit, so −16 >> 2 stays negative: −4.',
      },
      hints: ['~x equals −x − 1.', '-16 is 11111111 11111111 11111111 11110000.'],
      explain: '~5 = −6; 3·16 = 48; −16/4 = −4 (sign preserved); −16 >>> 28 leaves the top four 1-bits: 15.',
    },
    {
      id: 'bit-e5',
      type: 'fill',
      level: 'basic',
      title: 'Set, clear, toggle',
      prompt: 'Fill in the operator for each line (mask = `1 << i`).',
      code: `int setBit    = n [[0]] (1 << i);
int clearBit  = n [[1]] ~(1 << i);
int toggleBit = n [[2]] (1 << i);`,
      blanks: [
        { accept: ['|'], wrong: { '&': 'AND with the mask clears every other bit.', '^': 'XOR flips the bit; if it was already 1, it becomes 0.' }, placeholder: 'op' },
        { accept: ['&'], wrong: { '|': 'OR with ~mask would set almost every bit to 1.', '^': 'XOR with ~mask flips every other bit.' }, placeholder: 'op' },
        { accept: ['^'], wrong: { '|': 'OR always sets the bit to 1, not flip it.', '&': 'AND keeps only bit i.' }, placeholder: 'op' },
      ],
      hints: ['OR with 1 forces 1. AND with 0 forces 0. XOR with 1 flips.'],
      explain: 'Set: n | mask. Clear: n & ~mask. Toggle: n ^ mask.',
    },
    {
      id: 'bit-e6',
      type: 'bug',
      level: 'intermediate',
      title: 'Find the bug: is bit i set?',
      prompt: '`isSet(4, 2)` returns false, although 4 = 100 has bit 2 set. Find the bug.',
      code: `static boolean isSet(int n, int i) {
    int mask = 1 << i;
    return (n & mask) == 1;
}`,
      bugLine: 3,
      lineFeedback: { 2: '`1 << i` correctly builds a mask with only bit i set.' },
      fixes: [
        { text: '`return (n & mask) != 0;`', correct: true, feedback: 'Correct. n & mask is either 0 or exactly mask (2ⁱ), never 1 unless i = 0. Shifting first, `((n >> i) & 1) == 1`, is also correct.' },
        { text: '`return (n & i) != 0;`', feedback: 'That tests the bits of the number i, not bit position i.' },
        { text: '`return (n | mask) != 0;`', feedback: 'OR sets the bit, so this is almost always true.' },
        { text: '`return n & mask == 1;`', feedback: 'This does not compile: `==` binds tighter than `&`, giving int & boolean.' },
      ],
      hints: ['For n = 4, i = 2: what is n & mask in decimal?'],
      explain: 'n & mask isolates bit i, but its value is 2ⁱ, not 1. Compare with 0.',
    },
    {
      id: 'bit-e7',
      type: 'trace',
      level: 'intermediate',
      title: 'Dry run: n & (n − 1)',
      prompt: 'Run the counting loop on n = 44. For each iteration, fill in the new value of n and the count.',
      code: `while (n != 0) {
    n = n & (n - 1);
    count++;
}`,
      columns: [
        { key: 'n', label: 'n before', given: true },
        { key: 'bin', label: 'binary', given: true },
        { key: 'next', label: 'n & (n-1)' },
        { key: 'count', label: 'count' },
      ],
      rows: [
        { n: '44', bin: '101100', next: '40', count: '1' },
        { n: '40', bin: '101000', next: '32', count: '2' },
        { n: '32', bin: '100000', next: '0', count: '3' },
      ],
      cellFeedback: { next: 'Remove the lowest 1-bit: 101100 → 101000 = 40.', count: 'count increases by one per iteration, i.e. per 1-bit.' },
      explain: 'Each step removes exactly one 1-bit, so the loop runs once per set bit: 3.',
    },
    {
      id: 'bit-e8',
      type: 'choose',
      level: 'intermediate',
      title: 'Single Number: next step',
      prompt: '`nums = [4, 1, 2, 1, 2]`. After XOR-ing 4, 1 and 2, `x = 7` (0111). The next element is 1. What happens?',
      state: { vars: { x: 7, next: 1 }, bits: { rows: [{ label: 'x', value: 7 }, { label: 'next', value: 1 }], width: 4 } },
      options: [
        { text: 'x = 7 ^ 1 = 6 (0110): the earlier 1 is cancelled.', correct: true, feedback: 'Correct. Bit 0 flips back to 0, removing the first 1.' },
        { text: 'x = 7 + 1 = 8.', feedback: 'We XOR, not add.' },
        { text: 'x = 7 & 1 = 1.', feedback: 'AND would destroy information about 4 and 2.' },
        { text: 'x stays 7 because 1 was already seen.', feedback: 'XOR has no memory of "seen"; the cancellation happens through the bit flip.' },
      ],
      explain: 'After the final 2, x = 6 ^ 2 = 4: only the single number survives.',
    },
    {
      id: 'bit-e9',
      type: 'compare',
      level: 'advanced',
      multi: true,
      title: 'When is XOR valid?',
      prompt: '"Every element appears **three times** except one, which appears once. Find it." Select **all** correct approaches.',
      options: [
        { text: 'XOR all elements.', feedback: 'x ^ x ^ x = x, so tripled values do not cancel. The result mixes them together.' },
        { text: 'HashMap counts, then return the value with count 1.', correct: true, feedback: 'Always valid: O(n) time, O(n) space.' },
        { text: 'For each bit position, count the 1s across all numbers; take the count mod 3.', correct: true, feedback: 'Valid: tripled values contribute multiples of 3 to every bit count, so the remainder is the single number\'s bit. O(32n) time, O(1) space.' },
        { text: 'Sort, then XOR adjacent pairs.', feedback: 'Pairing does not match "three times".' },
      ],
      explain: 'XOR cancels pairs. With triples, generalise the idea: count each bit modulo 3.',
    },
    {
      id: 'bit-e10',
      type: 'mcq',
      level: 'intermediate',
      title: 'Power-of-two check',
      prompt: 'Why does `isPowerOfTwo` need the `n > 0` part in `n > 0 && (n & (n - 1)) == 0`?',
      options: [
        { text: 'Because 0 & (−1) == 0 and Integer.MIN_VALUE also has one set bit, but neither is a power of two.', correct: true, feedback: 'Correct. Without the guard, 0 and MIN_VALUE would pass.' },
        { text: 'Because & does not work on negative numbers.', feedback: 'Bitwise operators work on all ints.' },
        { text: 'To avoid integer overflow in n − 1.', feedback: 'MIN_VALUE − 1 does overflow, but the real reason is false positives.' },
        { text: 'It is not needed.', feedback: 'Try n = 0: 0 & −1 = 0, so it would be reported as a power of two.' },
      ],
      explain: 'Powers of two are positive and have exactly one 1-bit. 0 has none; MIN_VALUE has one but is negative.',
    },
    {
      id: 'bit-e11',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern',
      prompt: '"Generate every subset of a list of 15 distinct items." Which approach fits the constraint?',
      options: [
        { text: 'Loop mask from 0 to 2¹⁵ − 1; include item i when bit i of mask is 1.', correct: true, feedback: 'Yes. 2¹⁵ = 32,768 masks, and each mask is one subset.' },
        { text: 'XOR all items.', feedback: 'XOR combines values; it does not enumerate choices.' },
        { text: 'Sort and use two pointers.', feedback: 'Two pointers find pairs, not all subsets.' },
        { text: 'Use n & (n − 1) on the list length.', feedback: 'That manipulates one number; it does not generate subsets.' },
      ],
      explain: 'Each subset is a yes/no choice per item, which is exactly a 15-bit number. Valid because 2ⁿ is small for n = 15.',
    },
    {
      id: 'bit-e12',
      type: 'predict',
      level: 'intermediate',
      title: 'Lowest bit tricks',
      run: 'main',
      code: `int n = 12;                 // 1100
System.out.println(n & -n);
System.out.println(n & (n - 1));
System.out.println(Integer.bitCount(n));
System.out.println((n & 1) == 0 ? "even" : "odd");`,
      answer: `4
8
2
even`,
      wrong: {
        '8\n4\n2\neven': 'n & -n isolates the **lowest** 1-bit (0100 = 4); n & (n − 1) removes it (1000 = 8).',
        '4\n8\n4\neven': 'bitCount counts 1-bits: 1100 has two.',
      },
      hints: ['12 = 1100. Which is its lowest 1-bit?'],
      explain: 'Lowest set bit of 1100 is 0100 = 4. Removing it leaves 1000 = 8. Two 1-bits. Bit 0 is 0 → even.',
    },
  ],

  revision: [
    { q: 'Convert 26 to binary.', a: '11010 (16 + 8 + 2).' },
    { q: 'What does `n & (n - 1)` do?', a: 'Clears the lowest set bit of n.' },
    { q: 'How do you test whether bit i of n is set?', a: '`(n & (1 << i)) != 0` or `((n >> i) & 1) == 1`.' },
    { q: 'Difference between `>>` and `>>>`?', a: '`>>` copies the sign bit into the left; `>>>` always shifts in zeros.' },
    { q: 'Why does XOR find the single number?', a: 'x ^ x = 0 and x ^ 0 = x; paired values cancel, leaving the unpaired one.' },
    { q: 'When is the XOR trick NOT valid?', a: 'When other values may appear an odd number of times (e.g. three times) or counts are arbitrary.' },
    { q: 'How is −x represented in two\'s complement?', a: '~x + 1 (flip all bits, add one).' },
  ],
  keyIdeas: [
    { idea: 'Binary place values (powers of 2)', keywords: ['binary', 'power of 2', 'powers of two', 'place value', 'bit'] },
    { idea: 'Operators work bit by bit', keywords: ['and', 'or', 'xor', '&', '|', '^'] },
    { idea: 'Masks with 1 << i', keywords: ['mask', '1 << i', 'shift'] },
    { idea: 'XOR cancellation', keywords: ['cancel', 'x ^ x', 'xor'] },
    { idea: 'Constraints decide validity', keywords: ['constraint', 'valid', 'only when', 'guarantee'] },
  ],
  modelExplanation:
    'Numbers are stored in binary, where bit i is worth 2^i; a Java int has 32 bits and negatives use two\'s complement. Bitwise operators work bit by bit: AND keeps bits set in both, OR sets bits, XOR flips bits and cancels equal values, and shifts multiply or divide by powers of two. Masks like 1 << i let you check, set, clear or toggle a single bit, and n & (n - 1) removes the lowest set bit. These tricks give O(1)-space solutions, but only when the constraints make them valid, for example XOR finds a single number only when every other number appears an even number of times.',
};
