export default {
  id: 'arrays',
  topicId: 'arrays',
  title: 'Java Arrays',
  subtitle: 'Indexed storage, traversal, in-place updates, and how to measure the cost of a loop.',
  estimatedMinutes: 70,
  objectives: [
    'Create, read, update and traverse arrays without off-by-one errors',
    'Explain why index access is O(1) and why inserting in the middle is O(n)',
    'Estimate time and space complexity by counting loop iterations',
    'Use the core array patterns: accumulate, running best, two indices, write pointer, prefix sums',
    'Understand that arrays are passed to methods as references',
  ],
  sections: [
    {
      id: 'what',
      step: 'concept',
      title: 'What is an array?',
      blocks: [
        {
          type: 'text',
          md: `An **array** is a row of boxes, all of the same type, stored next to each other in memory. Each box has a number called its **index**. Indexes start at **0**, so an array of 5 elements has indexes 0, 1, 2, 3 and 4.

Three facts define a Java array:
- **Fixed size.** Once created, its length never changes.
- **One type.** An \`int[]\` holds only ints; a \`String[]\` holds only Strings.
- **Direct access by index.** \`arr[3]\` jumps straight to the fourth box.`,
        },
        {
          type: 'code',
          title: 'Creating arrays',
          run: 'main',
          code: `int[] scores = {82, 74, 91, 65};      // values known up front
int[] counts = new int[5];             // 5 boxes, all 0
String[] names = new String[3];        // 3 boxes, all null

System.out.println(scores.length);
System.out.println(scores[0]);
System.out.println(counts[4]);
System.out.println(names[1]);`,
          output: `4
82
0
null`,
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'Default values',
          md: '`new int[n]` fills with `0`, `new double[n]` with `0.0`, `new boolean[n]` with `false`, `new char[n]` with the null character, and object arrays (`String[]`, `Integer[]`) with `null`.',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The last index is length - 1',
          md: 'For `int[] a = new int[5]`, valid indexes are `0..4`. Reading `a[5]` throws `ArrayIndexOutOfBoundsException`. Most array bugs are **off-by-one** errors at the boundaries.',
        },
      ],
      alt: [
        {
          type: 'text',
          md: 'Picture a row of numbered **seats in a cinema**, starting from seat 0. Every seat holds exactly one person of the same "type". To find who sits in seat 3 you walk straight there; you do not ask everyone in the row. The row has a fixed number of seats, so you cannot add a seat in the middle; everyone would have to move.',
        },
      ],
    },
    {
      id: 'why',
      step: 'why',
      title: 'Why arrays, and what they cost',
      blocks: [
        {
          type: 'text',
          md: `Without arrays, storing 1000 scores would need 1000 variables. An array stores them under one name and lets a **loop** process all of them.

Arrays are also **fast to index**. Because the boxes sit next to each other and have the same size, Java finds box \`i\` with simple arithmetic: *start address + i × box size*. That is one calculation, no matter how big the array is. This is **O(1)**: constant time.`,
        },
        {
          type: 'table',
          columns: ['Operation', 'Cost', 'Why'],
          rows: [
            ['Read or write `arr[i]`', 'O(1)', 'Address is computed directly'],
            ['Find a value (unsorted)', 'O(n)', 'Must check boxes one by one'],
            ['Insert in the middle', 'O(n)', 'Every later element shifts one place right'],
            ['Delete from the middle', 'O(n)', 'Every later element shifts one place left'],
            ['Grow the array', 'Not possible', 'Create a bigger array and copy (O(n)), or use ArrayList'],
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'When to choose an array',
          md: 'Use an array when the size is known, you access by position, or you need counts over a small fixed range (for example `int[26]` for letters). Use `ArrayList` when the size changes, and `HashMap` when you look things up by value rather than by position.',
        },
      ],
    },
    {
      id: 'ops',
      step: 'java',
      title: 'Basic Java operations',
      blocks: [
        {
          type: 'operations',
          items: [
            {
              name: 'arr[i] (read) and arr[i] = v (write)',
              returns: 'O(1)',
              md: 'Indexing reads or overwrites one box. Writing never shifts other elements.',
              run: 'main',
              code: `int[] a = {5, 8, 2};
a[1] = 10;
System.out.println(a[0] + a[1] + a[2]);`,
              output: '17',
            },
            {
              name: 'for loop with an index',
              returns: 'Visits i = 0 .. length-1',
              md: 'Use the index form when you need the position, or when you modify elements.',
              run: 'main',
              code: `int[] a = {5, 8, 2};
for (int i = 0; i < a.length; i++) {
    System.out.println(i + ": " + a[i]);
}`,
              output: `0: 5
1: 8
2: 2`,
            },
            {
              name: 'for-each loop',
              returns: 'Gives each value, no index',
              md: 'Shorter when you only need the values. Assigning to the loop variable does **not** change the array.',
              run: 'main',
              code: `int[] a = {5, 8, 2};
int sum = 0;
for (int x : a) {
    sum += x;
}
System.out.println(sum);`,
              output: '15',
            },
            {
              name: 'Arrays.toString(arr)',
              returns: 'A readable String',
              md: 'Printing an array directly prints a memory reference like `[I@1b6d3586`. Use `Arrays.toString`.',
              run: 'main',
              code: `int[] a = {3, 1, 2};
System.out.println(Arrays.toString(a));`,
              output: '[3, 1, 2]',
            },
            {
              name: 'Arrays.sort(arr)',
              returns: 'void, sorts in place in O(n log n)',
              md: 'Sorts ascending. It changes the original array.',
              run: 'main',
              code: `int[] a = {3, 1, 2};
Arrays.sort(a);
System.out.println(Arrays.toString(a));`,
              output: '[1, 2, 3]',
            },
            {
              name: 'Arrays.fill(arr, v)',
              returns: 'void',
              md: 'Sets every box to the same value. Useful for initialising with -1 or a large number.',
              run: 'main',
              code: `int[] dist = new int[4];
Arrays.fill(dist, -1);
System.out.println(Arrays.toString(dist));`,
              output: '[-1, -1, -1, -1]',
            },
            {
              name: 'Arrays.copyOf(arr, newLength) / copyOfRange(arr, from, to)',
              returns: 'A new array',
              md: 'Creates an independent copy. `copyOfRange` includes `from` and excludes `to`.',
              run: 'main',
              code: `int[] a = {1, 2, 3, 4};
int[] bigger = Arrays.copyOf(a, 6);
int[] middle = Arrays.copyOfRange(a, 1, 3);
System.out.println(Arrays.toString(bigger));
System.out.println(Arrays.toString(middle));`,
              output: `[1, 2, 3, 4, 0, 0]
[2, 3]`,
            },
          ],
        },
        { type: 'viz', name: 'array-index' },
        { type: 'exercise', id: 'arr-e1' },
        { type: 'exercise', id: 'arr-e2' },
        { type: 'exercise', id: 'arr-e3' },
      ],
      exercises: ['arr-e1', 'arr-e2', 'arr-e3'],
    },
    {
      id: 'complexity',
      step: 'concept',
      title: 'Measuring cost: time and space complexity',
      blocks: [
        {
          type: 'text',
          md: `**Time complexity** describes how the number of steps grows as the input size *n* grows. We ignore constant factors and keep the dominant term. The quickest way to estimate it is to **count how many times the innermost statement runs**.`,
        },
        {
          type: 'compare',
          columns: [
            { title: 'One loop: O(n)', md: 'The body runs n times.', code: `for (int i = 0; i < n; i++) {\n    total += a[i];\n}` },
            { title: 'Nested loops: O(n²)', md: 'For each of n values of i, the inner loop runs up to n times.', code: `for (int i = 0; i < n; i++)\n    for (int j = i + 1; j < n; j++)\n        check(a[i], a[j]);` },
            { title: 'Halving: O(log n)', md: 'n is halved each step, so it takes about log₂ n steps to reach 1.', code: `while (n > 1) {\n    n = n / 2;\n    steps++;\n}` },
          ],
        },
        {
          type: 'table',
          columns: ['Complexity', 'Steps for n = 10⁵', 'Verdict (about 10⁸ simple steps per second)'],
          rows: [
            ['O(1)', '1', 'Instant'],
            ['O(log n)', '≈ 17', 'Instant'],
            ['O(n)', '10⁵', 'Instant'],
            ['O(n log n)', '≈ 1.7 × 10⁶', 'Fast'],
            ['O(n²)', '10¹⁰', 'Far too slow (minutes)'],
          ],
        },
        {
          type: 'text',
          md: `**Space complexity** counts the *extra* memory an algorithm uses, not counting the input. Creating a new array of size n is **O(n)** extra space. Using only a few variables, or changing the input in place, is **O(1)** extra space.`,
        },
        { type: 'exercise', id: 'arr-e4' },
      ],
      exercises: ['arr-e4'],
    },
    {
      id: 'examples',
      step: 'examples',
      title: 'Step-by-step examples',
      blocks: [
        { type: 'heading', text: 'Example 1: largest value (running best)' },
        {
          type: 'text',
          md: 'Keep the best value seen so far. Start it from the **first element**, not from 0, because the array could contain only negative numbers.',
        },
        {
          type: 'code',
          run: 'main',
          code: `int[] temps = {-4, -9, -1, -7};
int max = temps[0];
for (int i = 1; i < temps.length; i++) {
    if (temps[i] > max) max = temps[i];
}
System.out.println(max);`,
          output: '-1',
        },
        { type: 'heading', text: 'Example 2: reverse in place (two indices)' },
        {
          type: 'text',
          md: 'Swap the first and last elements, then move both indices inward. Stop when they meet. Only one temporary variable is needed, so extra space is **O(1)**.',
        },
        {
          type: 'code',
          run: 'main',
          code: `int[] a = {1, 2, 3, 4, 5};
int i = 0, j = a.length - 1;
while (i < j) {
    int tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
    i++;
    j--;
}
System.out.println(Arrays.toString(a));`,
          output: '[5, 4, 3, 2, 1]',
        },
        { type: 'heading', text: 'Example 3: running sum (prefix sums)' },
        {
          type: 'text',
          md: '`prefix[i]` stores the sum of `a[0..i]`. Each value builds on the previous one, so the whole array takes one pass. Later, the sum of any range `l..r` is `prefix[r] - prefix[l-1]` in O(1).',
        },
        {
          type: 'code',
          run: 'main',
          code: `int[] a = {3, 1, 4, 1, 5};
int[] prefix = new int[a.length];
prefix[0] = a[0];
for (int i = 1; i < a.length; i++) {
    prefix[i] = prefix[i - 1] + a[i];
}
System.out.println(Arrays.toString(prefix));
System.out.println(prefix[3] - prefix[0]); // sum of a[1..3]`,
          output: `[3, 4, 8, 9, 14]
6`,
        },
      ],
    },
    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: reversing in place',
      blocks: [
        {
          type: 'dryrun',
          code: `int i = 0, j = a.length - 1;
while (i < j) {
    int tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
    i++;
    j--;
}`,
          input: 'a = [1, 2, 3, 4, 5]',
          steps: [
            { line: 1, note: 'i starts at the first index, j at the last.', vars: { i: 0, j: 4 }, array: { values: [1, 2, 3, 4, 5], pointers: { i: 0, j: 4 } } },
            { line: 2, note: '0 < 4, so we enter the loop.', vars: { i: 0, j: 4 }, array: { values: [1, 2, 3, 4, 5], highlight: [0, 4], pointers: { i: 0, j: 4 } } },
            { line: 5, note: 'Swap a[0] and a[4] using tmp. Without tmp, the first assignment would overwrite 1 and lose it.', vars: { i: 0, j: 4, tmp: 1 }, array: { values: [5, 2, 3, 4, 1], ok: [0, 4], pointers: { i: 0, j: 4 } } },
            { line: 7, note: 'Move both indices inward.', vars: { i: 1, j: 3, tmp: 1 }, array: { values: [5, 2, 3, 4, 1], pointers: { i: 1, j: 3 } } },
            { line: 5, note: '1 < 3: swap a[1] and a[3].', vars: { i: 1, j: 3, tmp: 2 }, array: { values: [5, 4, 3, 2, 1], ok: [1, 3], pointers: { i: 1, j: 3 } } },
            { line: 7, note: 'i = 2, j = 2.', vars: { i: 2, j: 2, tmp: 2 }, array: { values: [5, 4, 3, 2, 1], pointers: { i: 2, j: 2 } } },
            { line: 2, note: '2 < 2 is false, so the loop stops. The middle element is already in place. We made n/2 = 2 swaps: O(n) time, O(1) extra space.', vars: { i: 2, j: 2 }, array: { values: [5, 4, 3, 2, 1], ok: [0, 1, 2, 3, 4] } },
          ],
        },
      ],
    },
    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'exercise', id: 'arr-e5' },
        { type: 'exercise', id: 'arr-e6' },
        { type: 'exercise', id: 'arr-e7' },
        { type: 'exercise', id: 'arr-e8' },
        { type: 'exercise', id: 'arr-e10' },
      ],
      exercises: ['arr-e5', 'arr-e6', 'arr-e7', 'arr-e8', 'arr-e10'],
    },
    {
      id: 'patterns',
      step: 'pattern',
      title: 'Array problem-solving patterns',
      blocks: [
        {
          type: 'table',
          columns: ['Pattern', 'Signal', 'Core idea', 'Example'],
          rows: [
            ['Accumulate', '"total", "count of…"', 'One variable updated per element', 'Sum, count negatives'],
            ['Running best', '"largest", "smallest", "best so far"', 'Track the best seen so far', 'Max element, best stock profit'],
            ['Two indices from both ends', '"reverse", "palindrome", "pair in sorted array"', 'Move i forward and j backward', 'Reverse in place'],
            ['Write pointer', '"in place", "remove", "move to end", "keep order"', 'One index reads, another writes the kept values', 'Move Zeroes'],
            ['Prefix sums', '"sum of range", "subarray sum"', 'Precompute running totals', 'Range sum queries'],
          ],
        },
        {
          type: 'text',
          md: `**Running best with a twist.** "Best Time to Buy and Sell Stock" looks different from "find the max", but the pattern is the same: walk once, remember the **cheapest price so far**, and at each day compare today's profit with the best profit so far. When a problem says "an earlier element and a later element", a running minimum or maximum is often all you need.`,
        },
        {
          type: 'transfer',
          title: 'Transfer: recognise the same pattern',
          items: [
            { title: 'Max element → Best Time to Buy and Sell Stock', problemId: 'best-time-stock', same: 'One pass with a running best.', changes: 'Track the minimum price so far, and the best difference.' },
            { title: 'Reverse → Rotate Array', problemId: 'rotate-array', same: 'In-place swaps with two indices.', changes: 'Reverse three ranges: whole, first k, rest.' },
            { title: 'Remove value → Move Zeroes', problemId: 'move-zeroes', same: 'Write pointer keeps wanted elements in order.', changes: 'Fill the remaining tail with zeros.' },
            { title: 'Running sum → Maximum Subarray', problemId: 'max-subarray', same: 'Build an answer from the previous step.', changes: 'Restart the running sum when it becomes harmful (negative).' },
          ],
        },
        { type: 'exercise', id: 'arr-e9' },
        { type: 'exercise', id: 'arr-e11' },
        { type: 'exercise', id: 'arr-e12' },
      ],
      exercises: ['arr-e9', 'arr-e11', 'arr-e12'],
    },
    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: Move Zeroes',
      blocks: [
        { type: 'text', md: 'Three ways to move zeros to the end while keeping the order of the other elements. Notice how the space cost drops while the time stays linear.' },
        { type: 'solutions', problemId: 'move-zeroes' },
      ],
    },
    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [
        { type: 'text', md: 'Solve these on your own, starting with the basic ones. Write the time and space complexity of your solution before checking the reference approaches.' },
        { type: 'problems', ids: ['second-largest', 'running-sum', 'move-zeroes', 'best-time-stock', 'rotate-array', 'max-subarray'] },
      ],
      problems: ['second-largest', 'running-sum', 'move-zeroes', 'best-time-stock', 'rotate-array', 'max-subarray'],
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
            'Indexes run from `0` to `length - 1`. `arr.length` is a field (no parentheses).',
            'Index access is **O(1)**; searching an unsorted array is **O(n)**; inserting or deleting in the middle is **O(n)**.',
            'Count loop iterations to estimate time complexity; count extra arrays to estimate space.',
            'Arrays are objects: a method that receives an array can change its contents.',
            'Core patterns: accumulate, running best, two indices, write pointer, prefix sums.',
          ],
        },
        {
          type: 'mistakes',
          items: [
            '`i <= arr.length` in a loop condition → `ArrayIndexOutOfBoundsException`.',
            'Starting a max search from `0` instead of `arr[0]` (fails for all-negative arrays).',
            'Printing an array with `System.out.println(arr)` instead of `Arrays.toString(arr)`.',
            '`int[] b = a;` copies the **reference**, not the elements. Use `Arrays.copyOf`.',
            'Changing the for-each variable and expecting the array to change.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'arr-e1',
      type: 'predict',
      level: 'basic',
      title: 'Default values',
      run: 'main',
      code: `int[] a = new int[3];
boolean[] b = new boolean[2];
String[] s = new String[2];
System.out.println(a[1] + " " + b[0] + " " + s[1]);`,
      answer: '0 false null',
      wrong: {
        '0 false ""': 'Object arrays (like `String[]`) are filled with `null`, not the empty string.',
        'error': 'Reading a default value is allowed. Only indexes outside `0..length-1` throw.',
        '0 0 null': '`boolean` defaults to `false`, not 0.',
      },
      hints: ['What does `new` fill each array type with?'],
      explain: '`int` → 0, `boolean` → false, objects (String) → null. String concatenation prints `null` as the text "null".',
    },
    {
      id: 'arr-e2',
      type: 'predict',
      level: 'basic',
      title: 'Length and last index',
      run: 'main',
      code: `int[] nums = {4, 7, 1, 9};
System.out.println(nums.length);
System.out.println(nums[nums.length - 1]);
System.out.println(nums[0] + nums[2]);`,
      answer: `4
9
5`,
      wrong: {
        '4\n1\n5': '`nums.length - 1` is 3, the **last** index, which holds 9.',
        '3\n9\n5': '`length` counts elements (4); the last *index* is length - 1 = 3.',
        '4\n9\n8': '`nums[2]` is the **third** element: 1. Indexes start at 0.',
      },
      hints: ['Indexes start at 0. Which index holds the last element?'],
      explain: 'length = 4, last index = 3 → 9, nums[0] + nums[2] = 4 + 1 = 5.',
    },
    {
      id: 'arr-e3',
      type: 'fill',
      level: 'basic',
      title: 'Sum every element',
      prompt: 'Complete the loop so `total` becomes the sum of all elements.',
      code: `int total = 0;
for (int i = 0; [[0]]; i++) {
    total += [[1]];
}`,
      blanks: [
        {
          accept: ['i < nums.length', 'i<nums.length', 'nums.length > i'],
          wrong: {
            'i <= nums.length': 'When `i == nums.length` the body reads `nums[nums.length]`, which is out of bounds. Use `<`.',
            'i < nums.length - 1': 'This stops one element early and skips the last element.',
            'i < nums.length()': '`length` is a field on arrays, not a method: no parentheses.',
          },
          placeholder: 'condition',
        },
        { accept: ['nums[i]'], wrong: { 'i': 'This adds the index, not the value stored at that index.', 'nums': 'You need one element: `nums[i]`.' }, placeholder: 'element' },
      ],
      hints: ['The last valid index is `nums.length - 1`.'],
      explain: '`i < nums.length` visits indexes 0..length-1, and `nums[i]` is the element at each index.',
    },
    {
      id: 'arr-e4',
      type: 'mcq',
      level: 'basic',
      title: 'Count the iterations',
      prompt: 'What is the time complexity of this method for an array of length n?',
      code: `int countPairs(int[] a) {
    int count = 0;
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] == a[j]) count++;
    return count;
}`,
      options: [
        { text: 'O(n²)', correct: true, feedback: 'Correct. The inner body runs (n-1) + (n-2) + … + 1 = n(n-1)/2 times, which grows like n².' },
        { text: 'O(n)', feedback: 'There are two nested loops; for each i the inner loop can run up to n - 1 times.' },
        { text: 'O(n log n)', feedback: 'Nothing is halved or sorted here.' },
        { text: 'O(n²/2), which is better than O(n²)', feedback: 'Big-O drops constant factors: n²/2 is still O(n²).' },
      ],
      explain: 'Starting j at i + 1 halves the work but does not change the growth rate: n(n-1)/2 is O(n²).',
    },
    {
      id: 'arr-e5',
      type: 'bug',
      level: 'basic',
      title: 'Find the bug: maximum',
      prompt: 'This method crashes on every input. Find the line and choose the fix.',
      code: `static int max(int[] arr) {
    int best = arr[0];
    for (int i = 1; i <= arr.length; i++) {
        if (arr[i] > best) best = arr[i];
    }
    return best;
}`,
      bugLine: 3,
      lineFeedback: {
        2: 'Starting from arr[0] is correct. It works even when every value is negative.',
        4: 'The comparison is fine; the problem is which values of i reach it.',
      },
      fixes: [
        { text: '`for (int i = 1; i < arr.length; i++)`', correct: true, feedback: 'Correct. The last valid index is length - 1.' },
        { text: 'Wrap line 4 in `try { … } catch (Exception e) {}`', feedback: 'That hides the symptom instead of fixing the loop bound. The loop still reads past the end of the array.' },
        { text: 'Change line 2 to `int best = 0;`', feedback: 'That would break arrays with only negative numbers, and the crash would remain.' },
        { text: '`for (int i = 1; i < arr.length - 1; i++)`', feedback: 'This skips the last element, so a maximum at the end would be missed.' },
      ],
      hints: ['What is the value of `i` in the final iteration?'],
      explain: 'With `<=`, the last iteration has `i == arr.length`, and `arr[arr.length]` is out of bounds.',
    },
    {
      id: 'arr-e6',
      type: 'trace',
      level: 'basic',
      title: 'Dry run: running maximum',
      prompt: 'Trace `best` after each iteration for `arr = [3, 8, 2, 9, 4]` (best starts as arr[0] = 3).',
      code: `int best = arr[0];
for (int i = 1; i < arr.length; i++) {
    if (arr[i] > best) best = arr[i];
}`,
      columns: [
        { key: 'i', label: 'i', given: true },
        { key: 'v', label: 'arr[i]', given: true },
        { key: 'best', label: 'best after' },
      ],
      rows: [
        { i: '1', v: '8', best: '8' },
        { i: '2', v: '2', best: '8' },
        { i: '3', v: '9', best: '9' },
        { i: '4', v: '4', best: '9' },
      ],
      cellFeedback: { best: '`best` changes only when arr[i] is strictly larger; otherwise it keeps its old value.' },
      explain: 'best: 3 → 8 → 8 → 9 → 9. It only increases.',
    },
    {
      id: 'arr-e7',
      type: 'predict',
      level: 'intermediate',
      title: 'Arrays and methods',
      run: 'class',
      code: `static void addOne(int[] arr) {
    for (int i = 0; i < arr.length; i++) arr[i]++;
}

static void replace(int[] arr) {
    arr = new int[] {100};
}

public static void main(String[] args) {
    int[] a = {1, 2, 3};
    addOne(a);
    replace(a);
    System.out.println(Arrays.toString(a));
}`,
      answer: '[2, 3, 4]',
      wrong: {
        '[1, 2, 3]': '`addOne` receives a copy of the **reference**, which points to the same array, so its changes are visible to the caller.',
        '[100]': '`replace` only changes its local copy of the reference. The caller\'s `a` still points to the original array.',
        '[101]': '`replace` does not affect the caller at all.',
      },
      hints: ['Java passes a copy of the reference. Modifying the array through it vs. pointing the copy elsewhere: which one does the caller see?'],
      explain: 'Java is pass-by-value; for arrays the value is a reference. `addOne` changes the shared array. `replace` re-points only its own parameter.',
    },
    {
      id: 'arr-e8',
      type: 'choose',
      level: 'intermediate',
      title: 'Reverse: what next?',
      prompt: 'Reversing `[1, 2, 3, 4, 5]` in place. After the first swap and moving the indices, the state is below. What does the next iteration do?',
      state: { array: { values: [5, 2, 3, 4, 1], pointers: { i: 1, j: 3 }, highlight: [1, 3] }, vars: { i: 1, j: 3 } },
      options: [
        { text: 'Swap a[1] and a[3], then i = 2 and j = 2.', correct: true, feedback: 'Correct. 1 < 3, so we swap 2 and 4 and move inward.' },
        { text: 'Swap a[1] and a[2].', feedback: 'Reversal swaps mirror positions: i with j, not neighbours.' },
        { text: 'Stop, because the first and last elements are already swapped.', feedback: 'The loop continues while i < j; 1 < 3 still holds.' },
        { text: 'Swap a[0] and a[4] again.', feedback: 'That would undo the first swap. The indices have moved inward.' },
      ],
      explain: 'Each iteration swaps a mirrored pair and moves both indices one step toward the middle.',
    },
    {
      id: 'arr-e9',
      type: 'compare',
      level: 'intermediate',
      title: 'Choose the approach: remove a value',
      prompt: 'Remove every occurrence of `val` from an array **in place**, keep the remaining order, and return the new length. Memory is tight. Which approach fits best?',
      options: [
        { text: 'Write pointer: `w` marks the next slot to keep; copy each non-val element to `a[w++]`.', correct: true, feedback: 'O(n) time, O(1) extra space, order preserved.' },
        { text: 'Create a new ArrayList with the kept elements, then copy back.', feedback: 'Correct result, but O(n) extra memory, which the constraint discourages.' },
        { text: 'Each time you find val, shift all later elements one step left.', feedback: 'Correct but O(n²) in the worst case (many vals).' },
        { text: 'Sort the array so all vals are together.', feedback: 'Sorting destroys the original order of the other elements.' },
      ],
      explain: 'A write pointer copies kept elements forward exactly once, so the array is compacted in one pass with no extra memory.',
    },
    {
      id: 'arr-e10',
      type: 'predict',
      level: 'intermediate',
      title: 'Copy or alias?',
      run: 'main',
      code: `int[] a = {1, 2, 3};
int[] b = a;
int[] c = Arrays.copyOf(a, a.length);
b[0] = 9;
c[1] = 8;
System.out.println(a[0] + " " + a[1]);`,
      answer: '9 2',
      wrong: {
        '1 2': '`b = a` does not copy elements. b and a are two names for the **same** array, so `b[0] = 9` changes a.',
        '9 8': '`c` is an independent copy, so changing c does not affect a.',
        '1 8': 'Swap your reasoning: b aliases a; c is the copy.',
      },
      hints: ['Which of b and c refers to the same array object as a?'],
      explain: '`b` is an alias of `a`, so a[0] becomes 9. `c` is a copy, so a[1] stays 2.',
    },
    {
      id: 'arr-e11',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern',
      prompt: '"Given daily temperatures, find the largest rise from an earlier day to a later day." Which pattern solves it in O(n)?',
      options: [
        { text: 'Running minimum: track the coldest day so far and the best (today - minSoFar).', correct: true, feedback: 'Yes. This is the same structure as Best Time to Buy and Sell Stock.' },
        { text: 'Sort the temperatures and subtract the first from the last.', feedback: 'Sorting loses the order: the coldest day might come after the hottest.' },
        { text: 'Prefix sums.', feedback: 'We compare pairs of single values, not range sums.' },
        { text: 'Reverse the array with two indices.', feedback: 'Reversing does not compute any differences.' },
      ],
      explain: '"Earlier element vs later element" with a best difference → remember the best earlier value (running min) while scanning.',
    },
    {
      id: 'arr-e12',
      type: 'optimize',
      level: 'intermediate',
      title: 'Optimise: many range-sum queries',
      prompt: 'You receive an array of n numbers and then **q queries** "sum from l to r". Summing each range with a loop costs O(n) per query, O(n·q) in total. How do you make each query O(1)?',
      options: [
        { text: 'Build `prefix` once (O(n)); answer each query with `prefix[r] - (l > 0 ? prefix[l-1] : 0)`.', correct: true, feedback: 'O(n + q) total. Precompute once, answer every query by subtraction.' },
        { text: 'Sort the array first.', feedback: 'Sorting changes positions, so the ranges l..r would mean something else.' },
        { text: 'Cache each query result in a HashMap.', feedback: 'Helps only for repeated identical queries; new ranges are still O(n).' },
        { text: 'Use a nested loop to precompute all pairs (l, r).', feedback: 'That takes O(n²) time and memory, which is worse for large n.' },
      ],
      explain: 'Prefix sums turn every range sum into one subtraction. This idea reappears with HashMap in "Subarray Sum Equals K".',
    },
  ],

  revision: [
    { q: 'What are the valid indexes of an array of length n?', a: '`0` to `n - 1`.' },
    { q: 'Why is `arr[i]` O(1)?', a: 'Elements are contiguous and equal-sized, so the address is computed directly: start + i × size.' },
    { q: 'What is the cost of inserting into the middle of an array?', a: 'O(n), because every later element must shift (and a full array must be copied to a bigger one).' },
    { q: 'What does `int[] b = a;` do?', a: 'Copies the reference. Both names refer to the same array. Use `Arrays.copyOf` for an independent copy.' },
    { q: 'Time complexity of two nested loops where j starts at i + 1?', a: 'O(n²). n(n-1)/2 iterations, constants dropped.' },
    { q: 'How do you get the sum of a[l..r] in O(1) after preprocessing?', a: 'Prefix sums: `prefix[r] - prefix[l-1]` (or `prefix[r]` when l = 0).' },
    { q: 'Why initialise a running max with `arr[0]` instead of 0?', a: 'If every value is negative, 0 would be returned incorrectly.' },
  ],
  keyIdeas: [
    { idea: 'Fixed-size, same-type elements', keywords: ['fixed', 'same type', 'size'] },
    { idea: 'Zero-based indexes', keywords: ['index', '0', 'zero'] },
    { idea: 'O(1) access by index', keywords: ['o(1)', 'constant', 'direct'] },
    { idea: 'Searching / inserting is O(n)', keywords: ['o(n)', 'shift', 'search', 'linear'] },
    { idea: 'Contiguous memory', keywords: ['contiguous', 'next to each other', 'memory', 'consecutive'] },
  ],
  modelExplanation:
    'An array is a fixed-size block of elements of the same type, stored contiguously in memory and accessed by a zero-based index. Because the address of element i can be computed directly, reading or writing arr[i] is O(1). Searching an unsorted array is O(n), and inserting or deleting in the middle is O(n) because later elements must shift. Arrays are passed to methods as references, so methods can modify their contents.',
};
