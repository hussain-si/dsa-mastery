export default {
  id: 'binary-search',
  topicId: 'binary-search',
  title: 'Binary Search',
  subtitle: 'Halve the search space each step: exact search, boundaries, and searching over the answer.',
  estimatedMinutes: 70,
  objectives: [
    'Explain why binary search needs sorted (or monotonic) data and why it is O(log n)',
    'Write the standard template without off-by-one errors or infinite loops',
    'Find boundaries: first index ≥ target (lower bound), first and last occurrence',
    'Recognise "binary search on the answer" problems via a monotonic yes/no condition',
    'Handle rotated sorted arrays by identifying the sorted half',
  ],
  sections: [
    {
      id: 'what',
      step: 'concept',
      title: 'What is binary search?',
      blocks: [
        {
          type: 'text',
          md: `Play "guess my number between 1 and 100". A smart player guesses **50**. If the answer is "higher", every number from 1 to 50 is eliminated in one move. Next guess 75, then 62… Each guess **halves** the remaining range, so at most 7 guesses are needed.

**Binary search** applies this to a **sorted array**: look at the middle element. If it is the target, stop. If it is smaller than the target, the target can only be in the right half; if larger, only in the left half. Repeat on the remaining half.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The one requirement',
          md: 'The data must be **sorted** (more generally: the property you test must be **monotonic**, meaning false…false, true…true). Without that, looking at the middle tells you nothing about which half to discard.',
        },
        {
          type: 'code',
          title: 'Standard binary search',
          run: 'class',
          code: `static int search(int[] a, int target) {
    int lo = 0, hi = a.length - 1;          // search space: a[lo..hi]
    while (lo <= hi) {                       // non-empty space
        int mid = lo + (hi - lo) / 2;        // middle, without overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;   // target is right of mid
        else hi = mid - 1;                   // target is left of mid
    }
    return -1;                               // space is empty: not found
}

public static void main(String[] args) {
    int[] a = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    System.out.println(search(a, 23));
    System.out.println(search(a, 7));
}`,
          output: `5
-1`,
        },
      ],
      alt: [
        {
          type: 'text',
          md: 'Think of finding a word in a **paper dictionary**. You open near the middle; if your word comes alphabetically later, you ignore the whole first half and open the middle of what remains. You never read pages one by one, and a 1000-page dictionary takes about 10 openings. The trick only works because the dictionary is in alphabetical order.',
        },
      ],
    },
    {
      id: 'why',
      step: 'why',
      title: 'Why it matters: O(log n)',
      blocks: [
        {
          type: 'text',
          md: 'Each step halves the search space: n → n/2 → n/4 → … → 1. The number of steps is about **log₂ n**. That grows incredibly slowly:',
        },
        {
          type: 'table',
          columns: ['n', 'Linear search (worst)', 'Binary search (worst)'],
          rows: [
            ['1,000', '1,000', '10'],
            ['1,000,000', '1,000,000', '20'],
            ['1,000,000,000', '1,000,000,000', '30'],
          ],
        },
        {
          type: 'text',
          md: `Binary search is not only for arrays. Whenever you can ask a yes/no question about a number **x** whose answer flips **once** (no for small x, yes for large x), you can binary search for the flip point. Examples: "can I finish in x days?", "is x² ≥ n?". This is called **binary search on the answer**.`,
        },
      ],
    },
    {
      id: 'ops',
      step: 'java',
      title: 'Java tools and the template',
      blocks: [
        {
          type: 'operations',
          items: [
            {
              name: 'Arrays.binarySearch(arr, key)',
              returns: 'Index if found; otherwise -(insertionPoint) - 1',
              md: 'Built in. A negative result encodes where the key **would** go: `insertionPoint = -(result + 1)`. With duplicates, it may return **any** matching index.',
              run: 'main',
              code: `int[] a = {1, 3, 5, 7, 9};
System.out.println(Arrays.binarySearch(a, 7));
int r = Arrays.binarySearch(a, 4);
System.out.println(r);
System.out.println(-(r + 1));`,
              output: `3
-3
2`,
            },
            {
              name: 'mid = lo + (hi - lo) / 2',
              returns: 'The middle index',
              md: '`(lo + hi) / 2` can overflow when lo + hi exceeds 2³¹ − 1 (large arrays, or searching over a big numeric range). `lo + (hi - lo) / 2` never overflows.',
              run: 'main',
              code: `int lo = 2_000_000_000, hi = 2_100_000_000;
System.out.println((lo + hi) / 2);
System.out.println(lo + (hi - lo) / 2);`,
              output: `-97483648
2050000000`,
            },
          ],
        },
        {
          type: 'table',
          columns: ['Template part', 'Closed interval [lo, hi]', 'Why'],
          rows: [
            ['Start', '`lo = 0, hi = n - 1`', 'Both ends are valid candidates'],
            ['Loop', '`while (lo <= hi)`', 'Run while at least one candidate remains'],
            ['Go right', '`lo = mid + 1`', 'mid is already ruled out'],
            ['Go left', '`hi = mid - 1`', 'mid is already ruled out'],
            ['Not found', 'return `-1` (lo is the insertion point)', 'The space became empty'],
          ],
        },
        { type: 'exercise', id: 'bs-e1' },
        { type: 'exercise', id: 'bs-e2' },
        { type: 'exercise', id: 'bs-e3' },
        { type: 'exercise', id: 'bs-e4' },
      ],
      exercises: ['bs-e1', 'bs-e2', 'bs-e3', 'bs-e4'],
    },
    {
      id: 'lab',
      step: 'examples',
      title: 'Interactive: you decide each step',
      blocks: [
        { type: 'text', md: 'Choose the direction at every step. If you choose wrong, the lab explains why that half cannot contain the target. Try a target that is **not** in the array and see where `lo` ends up.' },
        { type: 'viz', name: 'binary-search' },
        { type: 'heading', text: 'Finding a boundary: the first index with a[i] ≥ target' },
        {
          type: 'text',
          md: `Many problems need a **boundary**, not just any match: the first occurrence, the insertion position, the smallest valid answer. Use a **half-open** range \`[lo, hi)\` and keep \`mid\` as a candidate when it satisfies the condition:

- if \`a[mid] < target\`: mid and everything left of it is too small → \`lo = mid + 1\`
- else: mid **might be** the answer → \`hi = mid\` (do not discard it)

The loop ends when \`lo == hi\`, which is the first index whose value is ≥ target (or \`n\` if none).`,
        },
        {
          type: 'code',
          title: 'Lower bound',
          run: 'class',
          code: `static int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;              // answer is in [0, n]
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

public static void main(String[] args) {
    int[] a = {1, 3, 3, 3, 6, 8};
    System.out.println(lowerBound(a, 3));   // first 3
    System.out.println(lowerBound(a, 5));   // where 5 would go
    System.out.println(lowerBound(a, 9));   // past the end
}`,
          output: `1
4
6`,
        },
      ],
    },
    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: searching for 23',
      blocks: [
        {
          type: 'dryrun',
          code: `int lo = 0, hi = a.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;`,
          input: 'a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 23',
          steps: [
            { line: 1, note: 'The whole array is the search space.', vars: { lo: 0, hi: 9 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], pointers: { lo: 0, hi: 9 } } },
            { line: 3, note: 'mid = 0 + (9 − 0) / 2 = 4. a[4] = 16.', vars: { lo: 0, hi: 9, mid: 4 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], highlight: [4], pointers: { lo: 0, mid: 4, hi: 9 } } },
            { line: 5, note: '16 < 23: the target must be right of mid. Discard indexes 0..4: lo = 5.', vars: { lo: 5, hi: 9, mid: 4 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], dim: [0, 1, 2, 3, 4], pointers: { lo: 5, hi: 9 } } },
            { line: 3, note: 'mid = 5 + (9 − 5) / 2 = 7. a[7] = 56.', vars: { lo: 5, hi: 9, mid: 7 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], dim: [0, 1, 2, 3, 4], highlight: [7], pointers: { lo: 5, mid: 7, hi: 9 } } },
            { line: 6, note: '56 > 23: the target is left of mid. hi = 6.', vars: { lo: 5, hi: 6, mid: 7 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], dim: [0, 1, 2, 3, 4, 7, 8, 9], pointers: { lo: 5, hi: 6 } } },
            { line: 3, note: 'mid = 5 + (6 − 5) / 2 = 5. a[5] = 23.', vars: { lo: 5, hi: 6, mid: 5 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], dim: [0, 1, 2, 3, 4, 7, 8, 9], highlight: [5], pointers: { lo: 5, mid: 5, hi: 6 } } },
            { line: 4, note: 'Found at index 5 after 3 comparisons. A linear scan would have needed 6.', vars: { lo: 5, hi: 6, mid: 5 }, array: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], ok: [5] }, output: '5' },
          ],
        },
      ],
    },
    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'exercise', id: 'bs-e5' },
        { type: 'exercise', id: 'bs-e6' },
        { type: 'exercise', id: 'bs-e7' },
        { type: 'exercise', id: 'bs-e8' },
      ],
      exercises: ['bs-e5', 'bs-e6', 'bs-e7', 'bs-e8'],
    },
    {
      id: 'patterns',
      step: 'pattern',
      title: 'Binary search patterns',
      blocks: [
        {
          type: 'table',
          columns: ['Pattern', 'Signal', 'What you search for'],
          rows: [
            ['Exact match', '"sorted array", "find target"', 'An index with a[mid] == target'],
            ['Boundary (lower/upper bound)', '"first", "last", "insert position", "count of x"', 'The first index where a condition becomes true'],
            ['Binary search on the answer', '"minimum x such that…", "maximum x such that…", huge value range', 'The smallest x where a monotonic check `ok(x)` is true'],
            ['Rotated / partially sorted', '"rotated sorted array"', 'Decide which half is sorted, then whether the target lies in it'],
          ],
        },
        {
          type: 'text',
          md: '**The universal "first true" template.** Turn the problem into a yes/no function `ok(x)` that is false, false, …, true, true over the possible answers. Then search for the first true:',
        },
        {
          type: 'code',
          title: 'First-true template',
          code: `int lo = smallestPossibleAnswer, hi = largestPossibleAnswer;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (ok(mid)) hi = mid;        // mid works: the answer is mid or smaller
    else lo = mid + 1;            // mid fails: the answer is larger
}
return lo;                        // the first value where ok(...) is true`,
          note: 'Integer square root, minimum shipping capacity, minimum eating speed and "first bad version" are all this template with a different `ok`.',
        },
        {
          type: 'transfer',
          title: 'Transfer: one idea, many problems',
          items: [
            { title: 'Search → Search Insert Position', problemId: 'search-insert', same: 'Halve a sorted range.', changes: 'Return lo when not found: the boundary is the answer.' },
            { title: 'Lower bound → First and Last Position', problemId: 'first-last-position', same: 'Boundary search.', changes: 'Run it twice: first ≥ target and first > target.' },
            { title: 'Boundary → Integer Square Root', problemId: 'sqrt-int', same: 'First-true template.', changes: 'The "array" is the number line; ok(x) = x² > n.' },
            { title: 'Exact match → Rotated Array Search', problemId: 'rotated-search', same: 'Discard half per step.', changes: 'First determine which half is sorted.' },
          ],
        },
        { type: 'exercise', id: 'bs-e9' },
        { type: 'exercise', id: 'bs-e10' },
      ],
      exercises: ['bs-e9', 'bs-e10'],
    },
    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: First and Last Position',
      blocks: [{ type: 'solutions', problemId: 'first-last-position' }],
    },
    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [{ type: 'problems', ids: ['binary-search-basic', 'search-insert', 'first-last-position', 'sqrt-int', 'rotated-search'] }],
      problems: ['binary-search-basic', 'search-insert', 'first-last-position', 'sqrt-int', 'rotated-search'],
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
            'Binary search needs sorted data or a **monotonic** yes/no condition.',
            'Each step halves the space: **O(log n)** time, O(1) space (iterative).',
            'Closed template: `lo <= hi`, `lo = mid + 1`, `hi = mid - 1`. Half-open boundary template: `lo < hi`, `hi = mid`.',
            'Compute `mid = lo + (hi - lo) / 2` to avoid overflow.',
            'When not found, `lo` is the insertion point.',
          ],
        },
        {
          type: 'mistakes',
          items: [
            '`lo = mid` in the closed template → infinite loop when lo and hi are adjacent.',
            'Mixing templates (`lo < hi` with `hi = mid - 1`), which skips the answer.',
            'Running binary search on unsorted data.',
            'Overflow with `(lo + hi) / 2` on large ranges.',
            'Returning the first match found when the problem asks for the first occurrence.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'bs-e1',
      type: 'predict',
      level: 'basic',
      title: 'Arrays.binarySearch results',
      run: 'main',
      code: `int[] a = {2, 4, 6, 8, 10};
System.out.println(Arrays.binarySearch(a, 8));
System.out.println(Arrays.binarySearch(a, 5));`,
      answer: `3
-3`,
      wrong: {
        '3\n-1': 'For a missing key, Java returns -(insertionPoint) − 1. 5 would be inserted at index 2, so the result is -3.',
        '3\n2': 'A non-negative result would mean "found at that index". Missing keys give negative results.',
        '4\n-3': 'Indexes start at 0: 8 is at index 3.',
      },
      hints: ['Where would 5 be inserted to keep the array sorted?'],
      explain: '8 is at index 3. 5 belongs at index 2, so the method returns -(2) − 1 = -3.',
    },
    {
      id: 'bs-e2',
      type: 'mcq',
      level: 'basic',
      title: 'When does binary search work?',
      prompt: 'Someone runs binary search for 7 on `[4, 1, 9, 7, 3]` and gets "not found". Why?',
      options: [
        { text: 'The array is not sorted, so discarding a half based on the middle value is invalid.', correct: true, feedback: 'Correct. Middle is 9 > 7, so the search goes left and never sees index 3.' },
        { text: 'The array has an odd length.', feedback: 'Odd or even lengths are both fine; mid rounds down.' },
        { text: 'Binary search cannot find values in the right half.', feedback: 'It can; it just needs order to decide correctly.' },
        { text: '7 is too close to the middle.', feedback: 'Position is irrelevant when the data is sorted.' },
      ],
      explain: 'Binary search relies on order: everything left of mid is smaller, everything right is larger. Unsorted data breaks that guarantee.',
    },
    {
      id: 'bs-e3',
      type: 'fill',
      level: 'basic',
      title: 'Complete the template',
      prompt: 'Fill in the closed-interval binary search.',
      code: `int lo = 0, hi = a.length - 1;
while (lo <= hi) {
    int mid = [[0]];
    if (a[mid] == target) return mid;
    if (a[mid] < target) lo = [[1]];
    else hi = [[2]];
}
return -1;`,
      blanks: [
        {
          accept: ['lo + (hi - lo) / 2', '(lo + hi) >>> 1', 'lo+(hi-lo)/2'],
          wrong: {
            '(lo + hi) / 2': 'Correct idea, but `lo + hi` can overflow int for large values. Use `lo + (hi - lo) / 2`.',
            'a.length / 2': 'The middle must be of the **current** range lo..hi, not of the whole array.',
            '(hi - lo) / 2': 'This is an offset, not an index. Add it to lo.',
          },
          placeholder: 'middle',
        },
        { accept: ['mid + 1', 'mid+1'], wrong: { mid: 'mid has been checked already. Keeping it can loop forever when lo and hi are adjacent.' }, placeholder: 'new lo' },
        { accept: ['mid - 1', 'mid-1'], wrong: { mid: 'With `while (lo <= hi)`, keeping mid in the range can cause an infinite loop.' }, placeholder: 'new hi' },
      ],
      hints: ['After comparing a[mid], is mid still a possible answer?'],
      explain: 'mid is excluded after the comparison, so the new range is mid+1..hi or lo..mid−1. The overflow-safe middle is lo + (hi − lo) / 2.',
    },
    {
      id: 'bs-e4',
      type: 'mcq',
      level: 'basic',
      title: 'How many steps?',
      prompt: 'About how many iterations does binary search need, in the worst case, on a sorted array of **1,000,000** elements?',
      options: [
        { text: 'About 20', correct: true, feedback: 'Correct: 2²⁰ ≈ 1,048,576, so about 20 halvings reach a single element.' },
        { text: 'About 1,000', feedback: 'That is √n. Binary search is log₂ n.' },
        { text: 'About 500,000', feedback: 'That is n/2, typical for linear search on average.' },
        { text: 'About 6', feedback: 'That is log₁₀ n. Each step halves (base 2), not divides by 10.' },
      ],
      explain: 'Steps ≈ log₂(10⁶) ≈ 19.9.',
    },
    {
      id: 'bs-e5',
      type: 'bug',
      level: 'intermediate',
      title: 'Find the bug: the search never ends',
      prompt: '`search(new int[] {1, 3}, 3)` never returns. Find the line that causes the infinite loop.',
      code: `static int search(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid;
        else hi = mid - 1;
    }
    return -1;
}`,
      bugLine: 6,
      lineFeedback: { 3: '`lo <= hi` is correct for the closed template.', 4: 'The overflow-safe middle is correct.', 7: 'This branch correctly excludes mid.' },
      fixes: [
        { text: '`if (a[mid] < target) lo = mid + 1;`', correct: true, feedback: 'Correct. mid was checked and is too small, so exclude it.' },
        { text: 'Change the loop to `while (lo < hi)`', feedback: 'Then a single remaining element is never checked: searching for 1 in [1] returns -1.' },
        { text: '`int mid = (lo + hi + 1) / 2;`', feedback: 'Rounding up can fix this case but breaks the else-branch logic elsewhere; the real issue is not excluding mid.' },
        { text: '`else hi = mid;`', feedback: 'That changes the other branch and creates a second infinite-loop risk.' },
      ],
      hints: ['Trace it: lo = 0, hi = 1. What is mid? What happens to lo?'],
      explain: 'With lo = 0, hi = 1: mid = 0, a[0] = 1 < 3, so lo = mid = 0 again. Nothing changes and the loop repeats forever.',
    },
    {
      id: 'bs-e6',
      type: 'trace',
      level: 'basic',
      title: 'Dry run: search for 72',
      prompt: 'Search `a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]` for **72**. Fill in mid and a[mid] for each iteration.',
      code: `while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}`,
      columns: [
        { key: 'lo', label: 'lo', given: true },
        { key: 'hi', label: 'hi', given: true },
        { key: 'mid', label: 'mid' },
        { key: 'v', label: 'a[mid]' },
      ],
      rows: [
        { lo: '0', hi: '9', mid: '4', v: '16' },
        { lo: '5', hi: '9', mid: '7', v: '56' },
        { lo: '8', hi: '9', mid: '8', v: '72' },
      ],
      cellFeedback: { mid: 'mid = lo + (hi − lo) / 2 with integer division (rounds down).', v: 'Read a[mid] from the array: index 4 is 16, index 7 is 56.' },
      explain: '16 < 72 → lo = 5; 56 < 72 → lo = 8; a[8] = 72 → found.',
    },
    {
      id: 'bs-e7',
      type: 'choose',
      level: 'intermediate',
      title: 'Lower bound: next step',
      prompt: 'Finding the **first** index with `a[i] >= 3` using the half-open template. Current state: `lo = 0`, `hi = 6`, `mid = 3`, and `a[3] = 3`. What happens next?',
      state: { array: { values: [1, 3, 3, 3, 6, 8], highlight: [3], pointers: { lo: 0, mid: 3 } }, vars: { lo: 0, hi: 6, mid: 3, 'a[mid]': 3 } },
      options: [
        { text: '`hi = mid`: index 3 qualifies, but an earlier index might too, so keep it as a candidate.', correct: true, feedback: 'Correct. The answer is in [0, 3].' },
        { text: 'Return 3, because a[3] equals the target.', feedback: 'We need the **first** such index; indexes 1 and 2 also hold 3.' },
        { text: '`lo = mid + 1`', feedback: 'That discards index 3 and everything before it, losing the answer (index 1).' },
        { text: '`hi = mid - 1`', feedback: 'In the half-open template that would drop index 3 as a candidate, which breaks the case where it is the first qualifying index.' },
      ],
      explain: 'For boundary searches, a qualifying mid becomes the new exclusive upper end: the answer is mid or earlier.',
    },
    {
      id: 'bs-e8',
      type: 'predict',
      level: 'intermediate',
      title: 'Boundary search result',
      run: 'class',
      code: `static int firstGreater(int[] a, int x) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

public static void main(String[] args) {
    int[] a = {1, 3, 3, 3, 6, 8};
    System.out.println(firstGreater(a, 3));
    System.out.println(firstGreater(a, 3) - 1);
    System.out.println(firstGreater(a, 0));
}`,
      answer: `4
3
0`,
      wrong: {
        '1\n0\n0': 'Index 1 is the first value **≥ 3** (lower bound). This method moves lo past every value `<= x`, so it finds the first value **> 3**: index 4 (value 6).',
        '4\n3\n1': 'Every value is > 0, so the first greater index is 0.',
      },
      hints: ['The condition `a[mid] <= x` moves lo past every value equal to x.'],
      explain: 'Upper bound of 3 is index 4. Minus one gives the last 3 (index 3). Everything is greater than 0, so the answer is 0.',
    },
    {
      id: 'bs-e9',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern',
      prompt: '"A course has chapters of given lengths, read in order. Find the minimum number of pages per day so that you finish within D days." Which approach?',
      options: [
        { text: 'Binary search on the answer: pages-per-day x is feasible if a greedy day count with limit x is ≤ D; feasibility is monotonic in x.', correct: true, feedback: 'Yes. Larger x never makes it harder, so feasible values form a suffix to binary search.' },
        { text: 'Sort the chapters, then binary search for D.', feedback: 'The chapters must stay in order, and D is not a value in the array.' },
        { text: 'HashMap frequency counting.', feedback: 'There is nothing to count.' },
        { text: 'Two pointers from both ends.', feedback: 'There is no pairing.' },
      ],
      explain: 'Signal: "minimum x such that something is possible" + monotonic feasibility → binary search on the answer.',
    },
    {
      id: 'bs-e10',
      type: 'compare',
      level: 'intermediate',
      title: 'Choose the structure',
      prompt: 'You get 10⁵ numbers once, then 10⁵ queries: "what is the **smallest stored number ≥ q**?" Which approach answers each query in O(log n)?',
      options: [
        { text: 'Sort once (O(n log n)), then lower-bound binary search per query.', correct: true, feedback: 'Correct: total O((n + q) log n).' },
        { text: 'HashSet, then check q, q+1, q+2, … until found.', feedback: 'Gaps between values can be huge, so this can take far more than log n steps.' },
        { text: 'Linear scan per query.', feedback: 'O(n) per query → 10¹⁰ total steps.' },
        { text: 'HashMap from value to index.', feedback: 'A hash map answers exact lookups only, not "smallest ≥ q".' },
      ],
      explain: 'Hashing loses order. Ordered queries (floor, ceiling, ranges) need sorted data plus binary search (or a TreeSet).',
    },
  ],

  revision: [
    { q: 'What property must data have for binary search?', a: 'It must be sorted, or the tested condition must be monotonic (false…false, true…true).' },
    { q: 'Why `lo + (hi - lo) / 2` instead of `(lo + hi) / 2`?', a: 'lo + hi can overflow int; the subtraction form cannot.' },
    { q: 'After the closed-interval search fails, what does `lo` represent?', a: 'The insertion point: the index where the target would go.' },
    { q: 'What causes infinite loops in binary search?', a: 'Not shrinking the range, e.g. `lo = mid` when mid can equal lo.' },
    { q: 'How do you find the first and last occurrence of x?', a: 'Lower bound of x (first ≥ x) and upper bound of x (first > x) minus 1.' },
    { q: 'What is "binary search on the answer"?', a: 'Searching a numeric range for the first value where a monotonic feasibility check becomes true.' },
  ],
  keyIdeas: [
    { idea: 'Needs sorted / monotonic data', keywords: ['sorted', 'monotonic', 'order'] },
    { idea: 'Compare with the middle', keywords: ['middle', 'mid'] },
    { idea: 'Discards half each step', keywords: ['half', 'halve', 'discard', 'eliminate'] },
    { idea: 'O(log n)', keywords: ['log'] },
    { idea: 'Boundaries / insertion point', keywords: ['first', 'boundary', 'insert', 'lower bound'] },
  ],
  modelExplanation:
    'Binary search finds a target in sorted data by comparing it with the middle element and discarding the half that cannot contain it. Because the search space halves each step, it takes O(log n) time. It only works when the data is sorted, or more generally when a yes/no condition is monotonic. The same idea finds boundaries, such as the first index ≥ target, and can search over possible answers.',
};
