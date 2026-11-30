export default {
  id: 'hashset',
  topicId: 'hashset',
  title: 'Java HashSet',
  subtitle: 'Unique elements, O(1) membership checks, set algebra, and "have I seen this before?" patterns.',
  estimatedMinutes: 55,
  objectives: [
    'Explain what a set guarantees and how HashSet relates to HashMap',
    'Use add, contains, remove, retainAll, addAll and removeAll correctly, including their return values',
    'Replace O(n) list searches with O(1) set lookups inside loops',
    'Recognise duplicate detection, deduplication, set algebra, sequence-start and cycle-detection patterns',
    'Know when a bit-manipulation alternative is valid for duplicate problems, and when it is not',
  ],
  sections: [
    {
      id: 'what',
      step: 'concept',
      title: 'What is a Set?',
      blocks: [
        {
          type: 'text',
          md: `Think of the **guest list at a door**. The only question that matters is: *is this name on the list?* A name is either on it or not; writing the same name twice changes nothing.

A **Set** is exactly that: a collection of **unique** elements with a fast membership check. \`HashSet\` is the standard hash-based implementation. It has no index and no guaranteed order.`,
        },
        {
          type: 'code',
          title: 'A first HashSet',
          run: 'main',
          code: `Set<String> guests = new HashSet<>();
guests.add("Asha");
guests.add("Ravi");
guests.add("Asha");          // already present: ignored
System.out.println(guests.size());
System.out.println(guests.contains("Ravi"));
System.out.println(guests.contains("Meera"));`,
          output: `2
true
false`,
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'HashSet is a HashMap in disguise',
          md: 'Internally, a `HashSet<E>` stores each element as a **key** of a `HashMap<E, Object>` with a dummy value. Everything you learned about hashing applies: `add`, `contains` and `remove` are **O(1) on average**, elements need proper `equals`/`hashCode`, and there is no order.',
        },
      ],
      alt: [
        {
          type: 'text',
          md: 'Another picture: a **stamp collector\'s album** with exactly one slot per stamp design. When you get a stamp, you check its slot: if it is empty you place the stamp (add returns true); if a copy is already there, you do not add a second one (add returns false). You never care about the order of the album pages, only whether a design is there.',
        },
      ],
    },
    {
      id: 'why',
      step: 'why',
      title: 'Why do we need a Set?',
      blocks: [
        {
          type: 'text',
          md: `Many algorithms ask the same question inside a loop: **"have I seen this value before?"** With a list, \`list.contains(x)\` scans the whole list, so it is O(n). Inside a loop of n iterations that becomes **O(n²)**. A HashSet answers in O(1) on average, so the loop stays **O(n)**.`,
        },
        {
          type: 'compare',
          columns: [
            { title: 'List: O(n) per check', md: 'Scans every element.', code: `List<Integer> seen = new ArrayList<>();\nfor (int x : nums) {\n    if (seen.contains(x)) return true; // O(n)\n    seen.add(x);\n}` },
            { title: 'Set: O(1) per check', md: 'Hashes straight to a bucket.', code: `Set<Integer> seen = new HashSet<>();\nfor (int x : nums) {\n    if (seen.contains(x)) return true; // O(1)\n    seen.add(x);\n}` },
          ],
        },
        {
          type: 'table',
          columns: ['Choose', 'When you need'],
          rows: [
            ['`HashSet`', 'Fast membership, no order needed'],
            ['`LinkedHashSet`', 'Uniqueness **and** insertion order'],
            ['`TreeSet`', 'Sorted elements, floor/ceiling queries (O(log n) operations)'],
            ['`boolean[]`', 'Values in a small known range (e.g. 0..1000): even faster'],
            ['`HashMap`', 'Extra data per element (counts, indexes)'],
          ],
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
              name: 'add(e)',
              returns: 'true if added, false if it was already present',
              md: 'The return value is useful: `!set.add(x)` means "x is a duplicate".',
              run: 'main',
              code: `Set<Integer> s = new HashSet<>();
System.out.println(s.add(5));
System.out.println(s.add(5));`,
              output: `true
false`,
            },
            {
              name: 'contains(e) / remove(e)',
              returns: 'boolean / boolean (true if something was removed)',
              md: 'Both are O(1) on average.',
              run: 'main',
              code: `Set<Integer> s = new HashSet<>(List.of(1, 2, 3));
System.out.println(s.contains(2));
System.out.println(s.remove(2));
System.out.println(s.remove(2));
System.out.println(s.size());`,
              output: `true
true
false
2`,
            },
            {
              name: 'Building a set from a collection',
              returns: 'A new HashSet',
              md: '`List.of(...)` or `Arrays.asList(...)` work for object arrays. For an `int[]`, loop and add (Arrays.asList on an int[] does not box the elements).',
              run: 'main',
              code: `int[] nums = {3, 1, 3, 2, 1};
Set<Integer> unique = new HashSet<>();
for (int x : nums) unique.add(x);
System.out.println(unique.size());
Set<String> words = new HashSet<>(Arrays.asList("a", "b", "a"));
System.out.println(words.size());`,
              output: `3
2`,
            },
            {
              name: 'addAll / retainAll / removeAll',
              returns: 'boolean (true if the set changed)',
              md: 'Union, intersection and difference. They **modify** the set they are called on, so copy first if you need the original.',
              run: 'main',
              code: `Set<Integer> a = new HashSet<>(List.of(1, 2, 3, 4));
Set<Integer> b = new HashSet<>(List.of(3, 4, 5));
Set<Integer> union = new HashSet<>(a);
union.addAll(b);
Set<Integer> inter = new HashSet<>(a);
inter.retainAll(b);
Set<Integer> diff = new HashSet<>(a);
diff.removeAll(b);
System.out.println(union + " " + inter + " " + diff);`,
              output: '[1, 2, 3, 4, 5] [3, 4] [1, 2]',
            },
            {
              name: 'Iteration and LinkedHashSet',
              returns: '—',
              md: 'Iterate with for-each. HashSet order is unspecified; LinkedHashSet keeps insertion order.',
              run: 'main',
              code: `Set<String> ordered = new LinkedHashSet<>();
for (String w : new String[] {"pear", "fig", "pear", "kiwi"}) ordered.add(w);
for (String w : ordered) System.out.print(w + " ");
System.out.println();`,
              output: 'pear fig kiwi',
            },
          ],
        },
        { type: 'viz', name: 'hashset' },
        { type: 'exercise', id: 'hs-e1' },
        { type: 'exercise', id: 'hs-e2' },
        { type: 'exercise', id: 'hs-e3' },
      ],
      exercises: ['hs-e1', 'hs-e2', 'hs-e3'],
    },
    {
      id: 'examples',
      step: 'examples',
      title: 'Step-by-step examples',
      blocks: [
        { type: 'heading', text: 'Example 1: first repeated element' },
        {
          type: 'text',
          md: 'Scan left to right. Before adding x, check whether it is already in the set. The first x that is already there is the first element to repeat.',
        },
        {
          type: 'code',
          run: 'main',
          code: `int[] visits = {7, 3, 9, 3, 7};
Set<Integer> seen = new HashSet<>();
int firstRepeat = -1;
for (int x : visits) {
    if (!seen.add(x)) {
        firstRepeat = x;
        break;
    }
}
System.out.println(firstRepeat);`,
          output: '3',
          note: '7 repeats too, but 3 is the first value whose second occurrence appears.',
        },
        { type: 'heading', text: 'Example 2: remove duplicates, keep order' },
        {
          type: 'code',
          run: 'main',
          code: `int[] nums = {4, 1, 4, 2, 1, 5};
Set<Integer> seen = new HashSet<>();
List<Integer> out = new ArrayList<>();
for (int x : nums) {
    if (seen.add(x)) out.add(x);
}
System.out.println(out);`,
          output: '[4, 1, 2, 5]',
        },
      ],
    },
    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: contains duplicate',
      blocks: [
        {
          type: 'dryrun',
          code: `Set<Integer> seen = new HashSet<>();
for (int x : nums) {
    if (seen.contains(x)) return true;
    seen.add(x);
}
return false;`,
          input: 'nums = [3, 1, 4, 1, 5]',
          steps: [
            { line: 1, note: 'Start with an empty set.', array: { values: [3, 1, 4, 1, 5] }, set: { values: [] } },
            { line: 3, note: 'x = 3: not in the set.', vars: { x: 3 }, array: { values: [3, 1, 4, 1, 5], highlight: [0] }, set: { values: [] } },
            { line: 4, note: 'Add 3.', vars: { x: 3 }, array: { values: [3, 1, 4, 1, 5], highlight: [0] }, set: { values: [3], added: 3 } },
            { line: 4, note: 'x = 1: not present, add it.', vars: { x: 1 }, array: { values: [3, 1, 4, 1, 5], highlight: [1] }, set: { values: [3, 1], added: 1 } },
            { line: 4, note: 'x = 4: not present, add it.', vars: { x: 4 }, array: { values: [3, 1, 4, 1, 5], highlight: [2] }, set: { values: [3, 1, 4], added: 4 } },
            { line: 3, note: 'x = 1: contains(1) is true. A duplicate! Return true without looking at 5. Each check was O(1), so the scan is O(n) overall.', vars: { x: 1 }, array: { values: [3, 1, 4, 1, 5], bad: [1, 3] }, set: { values: [3, 1, 4] }, output: 'true' },
          ],
        },
      ],
    },
    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'exercise', id: 'hs-e4' },
        { type: 'exercise', id: 'hs-e5' },
        { type: 'exercise', id: 'hs-e6' },
        { type: 'exercise', id: 'hs-e7' },
      ],
      exercises: ['hs-e4', 'hs-e5', 'hs-e6', 'hs-e7'],
    },
    {
      id: 'patterns',
      step: 'pattern',
      title: 'Set problem-solving patterns',
      blocks: [
        {
          type: 'table',
          columns: ['Pattern', 'Signal', 'Core idea'],
          rows: [
            ['Seen-before check', '"duplicate", "repeated", "first to appear twice"', 'Check (or `!add`) before inserting'],
            ['Deduplicate', '"unique", "distinct"', 'Add everything; size = number of distinct values'],
            ['Set algebra', '"common", "in both", "only in one"', '`retainAll`, `addAll`, `removeAll`'],
            ['Sequence start', '"consecutive", "streak"', 'x starts a run only if x − 1 is not in the set'],
            ['Cycle detection', '"repeats forever", "loops back"', 'Store visited states; a repeat means a cycle'],
          ],
        },
        {
          type: 'text',
          md: `**The sequence-start trick.** To find the longest run of consecutive integers in O(n), put everything in a set. Only begin counting at numbers that have **no predecessor** (x − 1 not in the set). Each run is then counted exactly once from its start, so the total work is O(n) even though there is a loop inside a loop.`,
        },
        {
          type: 'transfer',
          title: 'Transfer: same idea, new problems',
          items: [
            { title: 'Contains Duplicate → Find the Duplicate Number', problemId: 'find-duplicate-number', same: 'Seen-before check.', changes: 'Return the value; extra constraints also allow sum/XOR tricks.' },
            { title: 'Seen-before → Happy Number', problemId: 'happy-number', same: 'Store what you have visited.', changes: 'The "values" are states of a process, and a repeat means an infinite loop.' },
            { title: 'Membership → Longest Consecutive Sequence', problemId: 'longest-consecutive', same: 'O(1) contains.', changes: 'Ask about neighbours (x − 1, x + 1), not x itself.' },
            { title: 'Set algebra → Intersection of Two Arrays', problemId: 'intersection-arrays', same: 'Build a set from one input.', changes: 'Probe it with the other input.' },
          ],
        },
        { type: 'exercise', id: 'hs-e8' },
        { type: 'exercise', id: 'hs-e9' },
        { type: 'exercise', id: 'hs-e10' },
      ],
      exercises: ['hs-e8', 'hs-e9', 'hs-e10'],
    },
    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: finding the duplicate',
      blocks: [
        {
          type: 'text',
          md: `This problem has four valid solutions: brute force, HashSet, HashMap counting, and **bit manipulation**. The XOR solution is valid **only** because of the constraints (values are exactly 1..n−1, and exactly one of them appears twice). Compare with [Contains Duplicate](/practice/contains-duplicate), where no such guarantee exists and XOR would give wrong answers.`,
        },
        { type: 'solutions', problemId: 'find-duplicate-number' },
      ],
    },
    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [{ type: 'problems', ids: ['contains-duplicate', 'intersection-arrays', 'find-duplicate-number', 'happy-number', 'longest-consecutive'] }],
      problems: ['contains-duplicate', 'intersection-arrays', 'find-duplicate-number', 'happy-number', 'longest-consecutive'],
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
            'A Set stores **unique** elements; HashSet gives O(1) average `add`, `contains`, `remove`.',
            '`add` returns `false` for duplicates, so `!set.add(x)` detects a repeat in one call.',
            'HashSet is backed by a HashMap: no order, needs `equals`/`hashCode`.',
            'Use LinkedHashSet for insertion order and TreeSet for sorted order.',
            'Patterns: seen-before, deduplicate, set algebra, sequence start, cycle detection.',
          ],
        },
        {
          type: 'mistakes',
          items: [
            'Using `List.contains` inside a loop (O(n²)).',
            'Reading `add`\'s return value backwards (true means *new*).',
            '`retainAll`/`removeAll` modify the original set; copy first.',
            'Expecting a HashSet to print in insertion or sorted order.',
            'Applying the XOR "find the duplicate" trick when duplicates may appear more than twice or values are arbitrary.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'hs-e1',
      type: 'predict',
      level: 'basic',
      title: 'Return values of add',
      run: 'main',
      code: `Set<String> seen = new HashSet<>();
System.out.println(seen.add("cat"));
System.out.println(seen.add("dog"));
System.out.println(seen.add("cat"));
System.out.println(seen.size());`,
      answer: `true
true
false
2`,
      wrong: {
        'true\ntrue\ntrue\n3': 'A set ignores duplicates: the second "cat" is not added, and `add` reports that by returning false.',
        'true\ntrue\nfalse\n3': 'The rejected "cat" is not stored, so size is 2.',
      },
      hints: ['What does `add` return when the element is already present?'],
      explain: '`add` returns true only when the set changes. The duplicate "cat" returns false and is not stored.',
    },
    {
      id: 'hs-e2',
      type: 'predict',
      level: 'basic',
      title: 'Deduplicate and query',
      run: 'main',
      code: `int[] nums = {4, 2, 4, 7, 2, 4};
Set<Integer> set = new HashSet<>();
for (int x : nums) set.add(x);
System.out.println(set.size());
System.out.println(set.contains(7));
System.out.println(set.remove(9));`,
      answer: `3
true
false`,
      wrong: {
        '6\ntrue\nfalse': 'Duplicates are stored once: the distinct values are 4, 2 and 7.',
        '3\ntrue\nnull': 'Set.remove returns a boolean (Map.remove returns the value).',
      },
      hints: ['How many distinct values are in the array?'],
      explain: 'Distinct values {2, 4, 7} → size 3; 7 is present; removing 9 changes nothing → false.',
    },
    {
      id: 'hs-e3',
      type: 'fill',
      level: 'basic',
      title: 'Complete the duplicate check',
      prompt: 'Return true as soon as a value appears for the second time.',
      code: `Set<Integer> seen = new HashSet<>();
for (int x : nums) {
    if ([[0]]) return true;
    seen.add(x);
}
return false;`,
      blanks: [
        {
          accept: ['seen.contains(x)', '!seen.add(x)'],
          wrong: {
            'seen.add(x)': '`add` returns true for a **new** value. You want the opposite.',
            'nums.contains(x)': 'Arrays do not have `contains`; the set is what remembers earlier values.',
            'seen.get(x)': 'Sets have no `get`. Use `contains`.',
          },
          placeholder: 'condition',
        },
      ],
      hints: ['Which method asks "is x already in the set?"'],
      explain: '`seen.contains(x)` is true exactly when x appeared earlier.',
    },
    {
      id: 'hs-e4',
      type: 'bug',
      level: 'basic',
      title: 'Find the bug: duplicate detection',
      prompt: 'This method returns true for `[1, 2, 3]`, which has no duplicates. Find the bug.',
      code: `static boolean hasDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (seen.add(x)) return true;
    }
    return false;
}`,
      bugLine: 4,
      lineFeedback: { 2: 'The set is the right structure.', 6: 'Returning false when the loop finishes is correct.' },
      fixes: [
        { text: '`if (!seen.add(x)) return true;`', correct: true, feedback: 'Correct. add returns false exactly when x was already present.' },
        { text: '`if (seen.contains(x)) return true;`', feedback: 'Nothing is ever added now, so the set stays empty and the method always returns false.' },
        { text: '`if (seen.add(x)) return false;`', feedback: 'This returns false after the very first element.' },
        { text: '`if (seen.size() > 1) return true;`', feedback: 'Size grows with distinct values too; it says nothing about duplicates.' },
      ],
      hints: ['What does `add` return for the very first element?'],
      explain: '`add` returns true for new elements, so the original code returns true at the first element.',
    },
    {
      id: 'hs-e5',
      type: 'trace',
      level: 'intermediate',
      title: 'Dry run: sequence starts',
      prompt: 'For `nums = [100, 4, 200, 1, 3, 2]` (all in a set), fill in whether `x - 1` is in the set, and the length of the run counted from x (write `-` when x is not a start).',
      code: `for (int x : set) {
    if (!set.contains(x - 1)) {        // x starts a run
        int len = 1;
        while (set.contains(x + len)) len++;
        best = Math.max(best, len);
    }
}`,
      columns: [
        { key: 'x', label: 'x', given: true },
        { key: 'prev', label: 'x-1 in set?' },
        { key: 'len', label: 'run length' },
      ],
      rows: [
        { x: '100', prev: 'false', len: '1' },
        { x: '4', prev: 'true', len: '-' },
        { x: '200', prev: 'false', len: '1' },
        { x: '1', prev: 'false', len: '4' },
        { x: '3', prev: 'true', len: '-' },
        { x: '2', prev: 'true', len: '-' },
      ],
      cellFeedback: {
        prev: 'Check whether the number just below x is in the input: 4 − 1 = 3 is present, so 4 is not a start.',
        len: 'Only starts count. From 1 the run is 1, 2, 3, 4 → length 4. Non-starts get "-".',
      },
      explain: 'Only 100, 200 and 1 are starts. Counting from 1 gives the longest run (4). Every number is visited by at most one run count.',
    },
    {
      id: 'hs-e6',
      type: 'predict',
      level: 'intermediate',
      title: 'Set algebra',
      run: 'main',
      code: `Set<Integer> a = new HashSet<>(List.of(1, 2, 3, 4));
Set<Integer> b = new HashSet<>(List.of(3, 4, 5));
Set<Integer> common = new HashSet<>(a);
common.retainAll(b);
Set<Integer> onlyA = new HashSet<>(a);
onlyA.removeAll(b);
System.out.println(common);
System.out.println(onlyA);
System.out.println(a.size());`,
      answer: `[3, 4]
[1, 2]
4`,
      wrong: {
        '[3, 4]\n[1, 2]\n2': 'retainAll and removeAll were called on **copies**, so `a` is unchanged: size 4.',
        '[1, 2, 3, 4, 5]\n[1, 2]\n4': '`retainAll` keeps only elements present in both sets (intersection).',
      },
      hints: ['Which set does each method modify?'],
      explain: 'Intersection {3, 4}; difference a − b = {1, 2}; `a` itself was never modified.',
    },
    {
      id: 'hs-e7',
      type: 'choose',
      level: 'intermediate',
      title: 'Happy Number: what now?',
      prompt: `Happy Number repeatedly replaces n with the sum of the squares of its digits. We store every value seen. Starting from 2 we have seen:
\`{2, 4, 16, 37, 58, 89, 145, 42, 20}\`. The next value is 2² + 0² = **4**. What should the algorithm do?`,
      state: { set: { values: [2, 4, 16, 37, 58, 89, 145, 42, 20], added: 4 }, vars: { n: 4 } },
      options: [
        { text: '4 is already in the set, so we are in a loop that never reaches 1: return false.', correct: true, feedback: 'Correct. Repeating a state means the sequence cycles forever.' },
        { text: 'Add 4 again and continue.', feedback: 'The set would not change, and the process would loop forever.' },
        { text: 'Return true because 4 is a perfect square.', feedback: 'Happiness means reaching 1; being a square is irrelevant.' },
        { text: 'Clear the set and restart from 4.', feedback: 'Clearing loses the evidence of the cycle; the loop would never end.' },
      ],
      explain: 'The process is deterministic: once a value repeats, the same sequence repeats forever. Without 1 in that cycle, n is not happy.',
    },
    {
      id: 'hs-e8',
      type: 'compare',
      level: 'intermediate',
      title: 'Choose the approach: contains duplicate',
      prompt: 'n = 10⁵ values in the range −10⁹..10⁹. You **must not modify the input**, and extra memory is fine. Which approach is best?',
      options: [
        { text: 'HashSet seen-before check.', correct: true, feedback: 'O(n) time, O(n) space, input untouched.' },
        { text: 'Sort the array and compare neighbours.', feedback: 'Sorting modifies the input (or needs an O(n) copy) and is O(n log n).' },
        { text: '`boolean[]` indexed by value.', feedback: 'The value range is 2×10⁹, which is far too much memory, and negative indexes need shifting.' },
        { text: 'XOR all values together.', feedback: 'XOR only finds the odd-one-out under special constraints; it cannot detect duplicates in general.' },
      ],
      explain: 'Wide value range + no modification → HashSet.',
    },
    {
      id: 'hs-e9',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern',
      prompt: '"A web log lists visited URLs in order. Return the first URL that is visited for the second time." Which pattern?',
      options: [
        { text: 'Seen-before check with a HashSet<String>.', correct: true, feedback: 'Yes. Scan in order and return the first URL whose add() fails.' },
        { text: 'Sort the URLs, then scan neighbours.', feedback: 'Sorting loses the visiting order, so you cannot tell which repeat came first.' },
        { text: 'Two pointers from both ends.', feedback: 'There is no pairing condition here.' },
        { text: 'Prefix sums.', feedback: 'Nothing is being summed.' },
      ],
      explain: '"First to appear twice" = seen-before check in original order.',
    },
    {
      id: 'hs-e10',
      type: 'mcq',
      level: 'basic',
      title: 'Which set?',
      prompt: 'You need to remove duplicate tags from a list **and keep the order in which they first appeared**. Which class?',
      options: [
        { text: '`LinkedHashSet<String>`', correct: true, feedback: 'Correct: uniqueness plus insertion order.' },
        { text: '`HashSet<String>`', feedback: 'Unique, but iteration order is unspecified.' },
        { text: '`TreeSet<String>`', feedback: 'Unique, but sorted alphabetically, not by first appearance.' },
        { text: '`ArrayList<String>`', feedback: 'Keeps order but allows duplicates, and contains() is O(n).' },
      ],
      explain: 'LinkedHashSet maintains a linked list of entries in insertion order on top of the hash table.',
    },
  ],

  revision: [
    { q: 'What does `set.add(x)` return, and how is that useful?', a: 'true if x was added (new), false if already present. `!set.add(x)` detects a duplicate in one call.' },
    { q: 'How is HashSet implemented?', a: 'As a HashMap whose keys are the elements (values are a dummy object).' },
    { q: 'Why is `list.contains` in a loop a problem?', a: 'It is O(n) per call, so the loop becomes O(n²). A HashSet check is O(1) average.' },
    { q: 'How do you compute the intersection of sets a and b without changing a?', a: '`Set<T> c = new HashSet<>(a); c.retainAll(b);`' },
    { q: 'In Longest Consecutive Sequence, why only count from x when x − 1 is absent?', a: 'So each run is counted once from its start, keeping the total work O(n).' },
    { q: 'When is the XOR trick for finding a duplicate valid?', a: 'Only with a guarantee like "values 1..n−1 each appear once, and exactly one of them appears twice".' },
  ],
  keyIdeas: [
    { idea: 'Stores unique elements only', keywords: ['unique', 'no duplicate', 'duplicates'] },
    { idea: 'Fast membership check', keywords: ['contains', 'o(1)', 'membership', 'fast'] },
    { idea: 'Backed by hashing / HashMap', keywords: ['hash', 'hashmap'] },
    { idea: 'No order', keywords: ['order'] },
    { idea: 'Used for seen-before checks', keywords: ['seen', 'visited', 'before'] },
  ],
  modelExplanation:
    'A HashSet stores unique elements and answers "is x in the set?" in O(1) on average, because it is built on a HashMap whose keys are the elements. Adding a duplicate does nothing and add returns false. It keeps no order. In DSA it is used to remember what has been seen, for example to detect duplicates or cycles in one pass instead of searching a list each time.',
};
