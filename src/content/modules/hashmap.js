// Java HashMap module.
// Blocks with `run: 'main'` are compiled and executed by scripts/validate-java.mjs
// (statements are placed inside main with `import java.util.*;`), and their
// printed output must equal `output`.

export default {
  id: 'hashmap',
  topicId: 'hashmap',
  title: 'Java HashMap',
  subtitle: 'Key-value storage, CRUD operations, and the counting and lookup patterns built on it.',
  estimatedMinutes: 75,
  objectives: [
    'Explain what a Map is and when a HashMap beats an array or a list',
    'Use put, get, getOrDefault, containsKey, remove, replace, keySet, values and entrySet correctly',
    'Describe at a basic level how hashing gives average O(1) lookups',
    'Recognise the frequency-counting, complement-lookup and prefix-sum patterns',
    'Implement and dry run Map-based solutions, and analyse their complexity',
  ],

  sections: [
    {
      id: 'what',
      step: 'concept',
      title: 'What is a Map?',
      blocks: [
        {
          type: 'text',
          md: `Think about the contacts app on your phone. You do not scroll through every number to find your friend. You type a **name**, and the app gives you the **number** that belongs to it.

That is exactly what a **Map** does. It stores **key-value pairs**: each key is linked to one value, and you look values up by their key.`,
        },
        {
          type: 'table',
          columns: ['Key (what you search by)', 'Value (what you get back)'],
          rows: [
            ['`"Asha"`', '`9876543210`'],
            ['`"Ravi"`', '`9123456780`'],
            ['`"Meera"`', '`9988776655`'],
          ],
        },
        {
          type: 'list',
          items: [
            '**Keys are unique.** Putting a value under an existing key replaces the old value. There is never a second `"Asha"` entry.',
            '**Values can repeat.** Two people can have the same score; two characters can both appear 3 times.',
            '**A key gives you its value directly.** You do not need to know a position or index.',
          ],
        },
        {
          type: 'text',
          md: `In Java, \`Map\` is an **interface** (a description of what a map can do). \`HashMap\` is the most common **implementation**. It uses a technique called **hashing** to find a key's value quickly. You will see how in a later section.`,
        },
        {
          type: 'code',
          title: 'Your first HashMap',
          run: 'main',
          code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
scores.put("Ravi", 74);
System.out.println(scores.get("Asha"));
System.out.println(scores.size());`,
          output: `82
2`,
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'Reading the type',
          md: '`Map<String, Integer>` means: keys are `String`, values are `Integer`. Generics need **object types**, so you write `Integer`, `Character`, `Long`, not `int`, `char`, `long`. Java converts between `int` and `Integer` automatically (autoboxing).',
        },
      ],
      alt: [
        {
          type: 'text',
          md: `Another way to picture it: a **row of lockers in a gym**. Every locker has a unique label (the key), and inside it is whatever you stored (the value). To get your things you go straight to your label. You never open every locker.

If you store something new under a label that already exists, the old contents are thrown out and replaced. Labels never repeat, but two lockers can hold identical items.`,
        },
      ],
    },

    {
      id: 'why',
      step: 'why',
      title: 'Why do we need a Map?',
      blocks: [
        {
          type: 'text',
          md: `Suppose you store student names and scores in two parallel arrays and you need Meera's score. With arrays you must **search**: check index 0, then 1, then 2… until you find "Meera". For *n* students that is up to *n* checks, which is **O(n)**.`,
        },
        {
          type: 'code',
          title: 'Searching parallel arrays: O(n)',
          run: 'main',
          code: `String[] names = {"Asha", "Ravi", "Meera"};
int[] marks = {82, 74, 91};
int found = -1;
for (int i = 0; i < names.length; i++) {
    if (names[i].equals("Meera")) {
        found = marks[i];
        break;
    }
}
System.out.println(found);`,
          output: '91',
        },
        {
          type: 'code',
          title: 'Same lookup with a HashMap: O(1) on average',
          run: 'main',
          code: `Map<String, Integer> marks = new HashMap<>();
marks.put("Asha", 82);
marks.put("Ravi", 74);
marks.put("Meera", 91);
System.out.println(marks.get("Meera"));`,
          output: '91',
        },
        {
          type: 'text',
          md: `If you do this lookup once, the difference is small. In algorithms we often do it **inside a loop**: "for every element, have I seen something related before?" A linear search inside a loop makes the whole algorithm **O(n²)**. A HashMap lookup inside the same loop keeps it **O(n)**. That is the main reason Maps appear in so many interview solutions.`,
        },
        { type: 'heading', text: 'Array vs HashMap' },
        {
          type: 'table',
          columns: ['', 'Array', 'HashMap'],
          rows: [
            ['Access by', 'Integer index `0..n-1`', 'Any key: `String`, `Integer`, `Character`, …'],
            ['Find by content', 'O(n) scan (O(log n) if sorted)', 'O(1) average with `get` / `containsKey`'],
            ['Order', 'Kept by index', 'No guaranteed order'],
            ['Size', 'Fixed at creation', 'Grows automatically'],
            ['Memory', 'Compact', 'Extra overhead per entry'],
            ['Great for', 'Positional data; counting a small known range (`int[26]`)', 'Lookups and counts for arbitrary keys'],
          ],
        },
        { type: 'heading', text: 'HashMap vs HashSet' },
        {
          type: 'table',
          columns: ['', 'HashMap<K, V>', 'HashSet<E>'],
          rows: [
            ['Stores', 'Key → value pairs', 'Unique elements only'],
            ['Answers', '"What belongs to this key?" / "How many times?"', '"Have I seen this before?"'],
            ['Add', '`put(k, v)`', '`add(e)`, which returns `false` if already present'],
            ['Check', '`containsKey(k)`, `get(k)`', '`contains(e)`'],
            ['Typical use', 'char → count, value → index', 'seen numbers, visited nodes'],
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Rule of thumb',
          md: 'If you need to remember **something about** each item (a count, an index, a list), use a **HashMap**. If you only need to remember **whether** you saw an item, use a **HashSet**.',
        },
        { type: 'exercise', id: 'hm-why-1' },
      ],
      exercises: ['hm-why-1'],
    },

    {
      id: 'ops',
      step: 'java',
      title: 'Basic Java operations (CRUD)',
      blocks: [
        {
          type: 'text',
          md: 'Every Map problem is built from a handful of operations. Learn what each one **returns**, especially when the key is missing, because that is where most bugs come from.',
        },
        {
          type: 'code',
          title: 'Creating a map',
          code: `import java.util.HashMap;
import java.util.Map;

Map<String, Integer> scores = new HashMap<>();      // String -> Integer
Map<Character, Integer> freq = new HashMap<>();     // char counts
Map<Integer, List<String>> groups = new HashMap<>(); // key -> list of values (needs java.util.List)`,
        },
        {
          type: 'operations',
          items: [
            {
              name: 'put(key, value)',
              returns: 'Returns the previous value for the key, or null if the key was new.',
              md: 'Adds a new entry, **or replaces** the value if the key already exists.',
              run: 'main',
              code: `Map<String, Integer> scores = new HashMap<>();
Integer a = scores.put("Asha", 82);  // new key
Integer b = scores.put("Asha", 90);  // existing key -> value replaced
System.out.println(a);
System.out.println(b);
System.out.println(scores.get("Asha"));
System.out.println(scores.size());`,
              output: `null
82
90
1`,
            },
            {
              name: 'get(key)',
              returns: 'Returns the value, or null if the key is not present.',
              md: 'Looks up the value for a key. A missing key does **not** throw an error; you get `null`.',
              run: 'main',
              code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
System.out.println(scores.get("Asha"));
System.out.println(scores.get("Meera"));`,
              output: `82
null`,
            },
            {
              name: 'getOrDefault(key, defaultValue)',
              returns: 'Returns the value, or defaultValue if the key is missing.',
              md: 'The safe way to read counts. It avoids `null` and the `NullPointerException` you get when unboxing `null` into an `int`.',
              run: 'main',
              code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
System.out.println(scores.getOrDefault("Asha", 0));
System.out.println(scores.getOrDefault("Meera", 0));`,
              output: `82
0`,
            },
            {
              name: 'containsKey(key)',
              returns: 'Returns true or false.',
              md: 'Checks whether a key exists. `containsValue(v)` exists too, but it scans every entry (O(n)), so avoid it in loops.',
              run: 'main',
              code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
System.out.println(scores.containsKey("Asha"));
System.out.println(scores.containsKey("Meera"));`,
              output: `true
false`,
            },
            {
              name: 'remove(key)',
              returns: 'Returns the removed value, or null if the key was not present.',
              md: 'Deletes the entry for a key.',
              run: 'main',
              code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
scores.put("Ravi", 74);
System.out.println(scores.remove("Ravi"));
System.out.println(scores.remove("Meera"));
System.out.println(scores.size());`,
              output: `74
null
1`,
            },
            {
              name: 'replace(key, value)',
              returns: 'Returns the old value, or null if the key was missing (and then nothing changes).',
              md: 'Updates **only if the key already exists**. Unlike `put`, it never adds a new key.',
              run: 'main',
              code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
System.out.println(scores.replace("Asha", 88));
System.out.println(scores.replace("Meera", 50));
System.out.println(scores.get("Asha"));
System.out.println(scores.containsKey("Meera"));`,
              output: `82
null
88
false`,
            },
            {
              name: 'keySet()',
              returns: 'A Set view of all keys.',
              md: 'Use it to loop over keys. Note the output order below: HashMap does **not** keep insertion order (we inserted 3, 1, 2).',
              run: 'main',
              code: `Map<Integer, String> students = new HashMap<>();
students.put(3, "Meera");
students.put(1, "Asha");
students.put(2, "Ravi");
for (int roll : students.keySet()) {
    System.out.println(roll);
}`,
              output: `1
2
3`,
            },
            {
              name: 'values()',
              returns: 'A Collection view of all values.',
              md: 'Use it when you only need the values, for example to find the maximum count.',
              run: 'main',
              code: `Map<Integer, String> students = new HashMap<>();
students.put(3, "Meera");
students.put(1, "Asha");
students.put(2, "Ravi");
for (String name : students.values()) {
    System.out.println(name);
}`,
              output: `Asha
Ravi
Meera`,
            },
            {
              name: 'entrySet()',
              returns: 'A Set of Map.Entry objects (key and value together).',
              md: 'The best way to iterate when you need both key and value: one pass, no extra `get` calls.',
              run: 'main',
              code: `Map<Integer, String> students = new HashMap<>();
students.put(3, "Meera");
students.put(1, "Asha");
students.put(2, "Ravi");
for (Map.Entry<Integer, String> e : students.entrySet()) {
    System.out.println(e.getKey() + " -> " + e.getValue());
}`,
              output: `1 -> Asha
2 -> Ravi
3 -> Meera`,
            },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Why did the keys come out sorted?',
          md: 'Small `Integer` keys happen to land in buckets in numeric order, so the output *looks* sorted. **Never rely on HashMap order.** If you need insertion order use `LinkedHashMap`; if you need sorted keys use `TreeMap`.',
        },
        { type: 'heading', text: 'Updating a value (the most common operation in DSA)' },
        {
          type: 'code',
          title: 'Three ways to increment a count',
          run: 'main',
          code: `Map<String, Integer> count = new HashMap<>();
// 1. getOrDefault: works for new and existing keys
count.put("x", count.getOrDefault("x", 0) + 1);
// 2. merge: "if absent put 1, else add 1"
count.merge("x", 1, Integer::sum);
// 3. containsKey check (longer, same result)
if (count.containsKey("x")) count.put("x", count.get("x") + 1);
else count.put("x", 1);
System.out.println(count.get("x"));`,
          output: '3',
        },
        { type: 'exercise', id: 'hm-e1' },
        { type: 'exercise', id: 'hm-e2' },
        { type: 'exercise', id: 'hm-e3' },
      ],
      exercises: ['hm-e1', 'hm-e2', 'hm-e3'],
    },

    {
      id: 'lab',
      step: 'concept',
      title: 'Interactive Map lab and what happens inside',
      blocks: [
        {
          type: 'text',
          md: 'Try each operation below and watch how the map changes. The bucket view shows a simplified picture of what `HashMap` does internally with `String` keys.',
        },
        { type: 'viz', name: 'hashmap' },
        { type: 'heading', text: 'How a HashMap finds a key so quickly' },
        {
          type: 'steps',
          items: [
            'Java calls `key.hashCode()`, which turns the key into an `int`. For `"Asha"` it is always the same number.',
            'HashMap mixes the bits a little (`h ^ (h >>> 16)`) and keeps only the low bits: `index = hash & (capacity - 1)`. The table starts with **16 buckets**, so the index is 0–15.',
            'The entry is stored in that bucket. To find it again, Java computes the same index and looks **only in that bucket**. That is why `get` does not scan the whole map.',
            'Two different keys can land in the same bucket (a **collision**). They are kept together in a short chain, and `equals()` picks the right one.',
            'When the number of entries exceeds **capacity × 0.75** (12 for 16 buckets), the table doubles and every entry is redistributed.',
          ],
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'Complexity',
          md: '`put`, `get`, `containsKey` and `remove` are **O(1) on average**. In the rare worst case (many keys colliding into one bucket) a lookup degrades. Since Java 8, long chains are converted to balanced trees, so the worst case is O(log n) per lookup rather than O(n).',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Two rules for keys',
          md: '1. Keys must implement `equals()` and `hashCode()` consistently. `String`, `Integer` and `Character` already do.\n2. Never change an object after using it as a key. Its hash would change and the map could no longer find it.',
        },
      ],
    },

    {
      id: 'example',
      step: 'examples',
      title: 'Step-by-step example: counting characters',
      blocks: [
        {
          type: 'text',
          md: `**Task:** count how many times each character appears in \`"banana"\`.

**Thinking:** we need to remember *something about* each character (its count), so we use a \`HashMap<Character, Integer>\`. For each character, read the current count (0 if it is new), add 1, and store it back.`,
        },
        {
          type: 'example',
          input: 's = "banana"',
          output: '{a=3, b=1, n=2}',
          explain: "'a' appears at indexes 1, 3, 5; 'b' at 0; 'n' at 2 and 4.",
        },
        {
          type: 'code',
          title: 'Character frequency',
          run: 'main',
          code: `String s = "banana";
Map<Character, Integer> freq = new HashMap<>();
for (char c : s.toCharArray()) {
    freq.put(c, freq.getOrDefault(c, 0) + 1);
}
System.out.println(freq);`,
          output: '{a=3, b=1, n=2}',
        },
        {
          type: 'steps',
          items: [
            '`s.toCharArray()` turns the string into `[b, a, n, a, n, a]` so we can loop over characters.',
            "`freq.getOrDefault(c, 0)` reads the current count. The first time we see a character it is not in the map, so we get `0`.",
            '`+ 1` counts this occurrence, and `put` writes the new count, replacing the old one.',
            'After the loop, every character maps to its total count. Time **O(n)**: one pass, O(1) work per character. Space **O(k)** for *k* distinct characters.',
          ],
        },
      ],
    },

    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: frequency of "banana"',
      blocks: [
        {
          type: 'text',
          md: 'Step through the loop. Watch the highlighted character, the value `getOrDefault` returns, and how the map changes after each `put`.',
        },
        {
          type: 'dryrun',
          code: `String s = "banana";
Map<Character, Integer> freq = new HashMap<>();
for (char c : s.toCharArray()) {
    freq.put(c, freq.getOrDefault(c, 0) + 1);
}
System.out.println(freq);`,
          steps: [
            { line: 2, note: 'Create an empty map. Nothing has been counted yet.', array: { values: ['b', 'a', 'n', 'a', 'n', 'a'] }, map: { entries: [] } },
            { line: 4, note: "c = 'b'. It is not in the map, so getOrDefault returns 0. Store 0 + 1 = 1.", vars: { c: "'b'", 'getOrDefault(c, 0)': 0 }, array: { values: ['b', 'a', 'n', 'a', 'n', 'a'], highlight: [0] }, map: { entries: [['b', 1]], added: 'b' } },
            { line: 4, note: "c = 'a'. New key again: 0 + 1 = 1.", vars: { c: "'a'", 'getOrDefault(c, 0)': 0 }, array: { values: ['b', 'a', 'n', 'a', 'n', 'a'], highlight: [1] }, map: { entries: [['a', 1], ['b', 1]], added: 'a' } },
            { line: 4, note: "c = 'n'. New key: count becomes 1.", vars: { c: "'n'", 'getOrDefault(c, 0)': 0 }, array: { values: ['b', 'a', 'n', 'a', 'n', 'a'], highlight: [2] }, map: { entries: [['a', 1], ['b', 1], ['n', 1]], added: 'n' } },
            { line: 4, note: "c = 'a' again. This time getOrDefault finds 1, so we store 1 + 1 = 2. put replaces the old value.", vars: { c: "'a'", 'getOrDefault(c, 0)': 1 }, array: { values: ['b', 'a', 'n', 'a', 'n', 'a'], highlight: [3] }, map: { entries: [['a', 2], ['b', 1], ['n', 1]], changed: 'a' } },
            { line: 4, note: "c = 'n'. Existing count 1 becomes 2.", vars: { c: "'n'", 'getOrDefault(c, 0)': 1 }, array: { values: ['b', 'a', 'n', 'a', 'n', 'a'], highlight: [4] }, map: { entries: [['a', 2], ['b', 1], ['n', 2]], changed: 'n' } },
            { line: 4, note: "c = 'a'. Existing count 2 becomes 3.", vars: { c: "'a'", 'getOrDefault(c, 0)': 2 }, array: { values: ['b', 'a', 'n', 'a', 'n', 'a'], highlight: [5] }, map: { entries: [['a', 3], ['b', 1], ['n', 2]], changed: 'a' } },
            { line: 6, note: 'The loop is finished. Printing the map gives {a=3, b=1, n=2}.', array: { values: ['b', 'a', 'n', 'a', 'n', 'a'] }, map: { entries: [['a', 3], ['b', 1], ['n', 2]] }, output: '{a=3, b=1, n=2}' },
          ],
        },
      ],
    },

    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'text', md: 'Work through these in order. Each one checks a single idea. If an answer is wrong, read the feedback; it explains exactly what happened.' },
        { type: 'exercise', id: 'hm-e4' },
        { type: 'exercise', id: 'hm-e5' },
        { type: 'exercise', id: 'hm-e6' },
        { type: 'exercise', id: 'hm-e7' },
        { type: 'exercise', id: 'hm-e8' },
        { type: 'exercise', id: 'hm-e9' },
      ],
      exercises: ['hm-e4', 'hm-e5', 'hm-e6', 'hm-e7', 'hm-e8', 'hm-e9'],
    },

    {
      id: 'patterns',
      step: 'pattern',
      title: 'Map problem-solving patterns',
      blocks: [
        {
          type: 'text',
          md: 'Almost every HashMap problem is one of a few patterns. The skill to build is **recognition**: reading a new problem and noticing the signal that says "a map will help here".',
        },
        {
          type: 'table',
          columns: ['Pattern', 'Signal in the problem', 'Map stores', 'Core idea'],
          rows: [
            ['Frequency counting', '"how many times", "most frequent", "same letters"', 'element → count', 'Count in one pass, then answer from the counts'],
            ['Duplicate detection', '"appears twice", "any repeated"', 'element → seen (or a HashSet)', 'Look up before inserting'],
            ['Character frequency', 'strings, letters, anagrams', 'char → count', 'Frequency counting on characters'],
            ['First non-repeating', '"first unique", "first that appears once"', 'char → count', 'Pass 1 counts, pass 2 finds the first count of 1'],
            ['Two Sum (complement lookup)', '"pair that adds up to target"', 'value → index', 'For each x, look for `target - x` among earlier values'],
            ['Group Anagrams', '"group items that are equivalent"', 'signature → list', 'Equivalent items share a computed key'],
            ['Counting elements / pairs', '"count pairs with property"', 'value → count so far', 'Add the existing count, then insert'],
            ['Prefix sum + map', '"number of subarrays with sum k"', 'prefix sum → count', '`sum(i..j) = prefix[j] - prefix[i-1]`'],
          ],
        },
        { type: 'heading', text: 'How to recognise that a Map will help' },
        {
          type: 'list',
          items: [
            'Your brute force has a nested loop where the inner loop **searches for something** (a match, a complement, a duplicate). Replace that search with a map lookup.',
            'The problem asks about **counts** or **frequencies**.',
            'You need to **group** items that share a property.',
            'You need to remember **where** (an index) you saw something.',
          ],
        },
        { type: 'heading', text: 'Counting pairs: the "count so far" trick' },
        {
          type: 'text',
          md: 'To count pairs `(i, j)` with `i < j` and `nums[i] == nums[j]`, process left to right. When you meet `x`, every earlier `x` forms a pair with it, so **add the current count of x first**, then increment it.',
        },
        { type: 'exercise', id: 'hm-e10' },
        { type: 'heading', text: 'Prefix sum with HashMap' },
        {
          type: 'text',
          md: `A **prefix sum** is the running total: \`prefix[j] = nums[0] + … + nums[j]\`. The sum of a subarray \`i..j\` is \`prefix[j] - prefix[i-1]\`.

If we want subarrays summing to \`k\`, then at position \`j\` we need an earlier prefix equal to \`prefix[j] - k\`. A map from **prefix sum → how many times we've seen it** answers that in O(1). This is the same "look for what you need among earlier values" idea as Two Sum, applied to running sums. See [Subarray Sum Equals K](/practice/subarray-sum-k) for the full walk-through.`,
        },
        {
          type: 'transfer',
          title: 'Transfer: what stays the same, what changes',
          items: [
            { title: 'Character frequency → Valid Anagram', problemId: 'valid-anagram', same: 'Count characters with a map (or int[26]).', changes: 'Count one string up and the other down, then check every count is 0.' },
            { title: 'Frequency → First Unique Character', problemId: 'first-unique-char', same: 'Build the count map in pass 1.', changes: 'Pass 2 walks the string in original order to find the first count of 1.' },
            { title: 'Duplicate detection → Two Sum', problemId: 'two-sum', same: 'One pass; look up before inserting.', changes: 'Look up the complement `target - x`, and store the index as the value.' },
            { title: 'Frequency → Group Anagrams', problemId: 'group-anagrams', same: 'A map from key to something.', changes: 'The key is a computed signature (sorted letters); the value is a list of words.' },
            { title: 'Two Sum → Subarray Sum Equals K', problemId: 'subarray-sum-k', same: 'Look for "what I need" among earlier values.', changes: 'The values are running sums; we count matches instead of returning indices.' },
          ],
        },
        { type: 'exercise', id: 'hm-e11' },
        { type: 'exercise', id: 'hm-e12' },
      ],
      exercises: ['hm-e10', 'hm-e11', 'hm-e12'],
    },

    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: Two Sum',
      blocks: [
        {
          type: 'text',
          md: 'Two Sum is the classic example of a HashMap turning an O(n²) search into O(n). Compare the approaches. Look at **why** each one works and **when** you would choose it, not only at the code.',
        },
        { type: 'solutions', problemId: 'two-sum' },
      ],
    },

    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [
        {
          type: 'text',
          md: 'Now solve problems on your own. Try each one **before** opening hints. A problem counts as solved independently only when you solve it without hints and without viewing a solution.',
        },
        { type: 'problems', ids: ['most-frequent-char', 'first-unique-char', 'valid-anagram', 'majority-element', 'group-anagrams', 'subarray-sum-k'] },
      ],
      problems: ['most-frequent-char', 'first-unique-char', 'valid-anagram', 'majority-element', 'group-anagrams', 'subarray-sum-k'],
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
            'A Map stores **key → value** pairs. Keys are unique; `put` on an existing key replaces the value.',
            '`get` returns `null` for missing keys; use `getOrDefault(key, 0)` for counts.',
            'HashMap operations are **O(1) on average** because the key\'s hash points directly to a bucket.',
            'HashMap has **no guaranteed order**. Use `LinkedHashMap` for insertion order and `TreeMap` for sorted keys.',
            'Use `entrySet()` to iterate keys and values together.',
            'Pattern signal: a nested loop whose inner loop *searches* can usually become one loop plus a map lookup.',
          ],
        },
        {
          type: 'mistakes',
          items: [
            '`map.get(k) + 1` when `k` is missing → `NullPointerException` (unboxing `null`). Use `getOrDefault`.',
            'Comparing `Integer` values with `==`. It works for -128..127 only, because of the Integer cache. Use `.equals()` or unbox to `int`.',
            'Removing from a map while looping over `keySet()` → `ConcurrentModificationException`. Use `map.entrySet().removeIf(...)` or an iterator.',
            'Expecting the printed order to match insertion order.',
            'In Two Sum, inserting the current number **before** checking for its complement, which lets an element pair with itself.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'hm-why-1',
      type: 'mcq',
      level: 'basic',
      title: 'Array, HashMap or HashSet?',
      prompt: 'You must record, for each word in a document, **how many times** it appears. Which structure fits best?',
      options: [
        { text: '`HashMap<String, Integer>`', correct: true, feedback: 'Correct. You need to remember something *about* each word (its count), so a map from word to count fits.' },
        { text: '`HashSet<String>`', feedback: 'A set only remembers *whether* a word appeared, not how many times. You would lose the counts.' },
        { text: '`String[]` with a linear search for each word', feedback: 'This works but each lookup is O(n), making the whole count O(n²) for n words.' },
        { text: '`int[26]`', feedback: 'A fixed-size array works for single lowercase letters (26 possibilities), not for arbitrary words.' },
      ],
      explain: 'Counting arbitrary keys → HashMap. Membership only → HashSet. Small known range of keys → int array.',
    },
    {
      id: 'hm-e1',
      type: 'predict',
      level: 'basic',
      title: 'put() with an existing key',
      run: 'main',
      code: `Map<String, Integer> ages = new HashMap<>();
ages.put("Asha", 21);
ages.put("Ravi", 25);
ages.put("Asha", 22);
System.out.println(ages.size());
System.out.println(ages.get("Asha"));`,
      answer: `2
22`,
      wrong: {
        '3\n22': '`put` with a key that already exists **replaces** the value. It does not add a second "Asha" entry, so size stays 2.',
        '2\n21': 'The third line `put("Asha", 22)` overwrote 21. The latest `put` wins.',
        '3\n21': 'Keys are unique: the second "Asha" replaces the first (size 2), and the value becomes 22.',
      },
      hints: ['How many **distinct** keys were inserted?', 'What happens to the old value when you `put` an existing key?'],
      explain: 'Keys are unique. The map has two keys ("Asha", "Ravi"). The second `put("Asha", 22)` replaced 21 with 22.',
    },
    {
      id: 'hm-e2',
      type: 'predict',
      level: 'basic',
      title: 'Missing keys',
      run: 'main',
      code: `Map<String, Integer> stock = new HashMap<>();
stock.put("apple", 5);
System.out.println(stock.get("mango"));
System.out.println(stock.getOrDefault("mango", 0));
System.out.println(stock.containsKey("apple"));`,
      answer: `null
0
true`,
      wrong: {
        '0\n0\ntrue': '`get` does not invent a default. For a missing key it returns `null`. Only `getOrDefault` returns the default you pass.',
        'error': 'No exception is thrown. `get` on a missing key simply returns `null`. An exception would happen only if you unboxed that `null` into an `int`.',
      },
      hints: ['What does `get` return when a key does not exist?'],
      explain: '`get("mango")` → `null` (missing). `getOrDefault("mango", 0)` → `0`. `containsKey("apple")` → `true`.',
    },
    {
      id: 'hm-e3',
      type: 'predict',
      level: 'basic',
      title: 'Return values of put and remove',
      run: 'main',
      code: `Map<Integer, String> m = new HashMap<>();
System.out.println(m.put(1, "one"));
System.out.println(m.put(1, "uno"));
System.out.println(m.remove(1));
System.out.println(m.isEmpty());`,
      answer: `null
one
uno
true`,
      wrong: {
        'one\nuno\nuno\ntrue': '`put` returns the **previous** value. On the first `put` there is no previous value, so it returns `null`.',
        'null\nuno\nuno\ntrue': 'The second `put` returns the value that was *replaced*, which is "one", not the new value.',
        'null\none\none\ntrue': 'When `remove(1)` runs, the value is "uno" (it was replaced). `remove` returns the value it removed.',
      },
      hints: ['`put` returns the value that was there **before** this call.'],
      explain: 'First put: no previous value → `null`. Second put replaces "one" → returns "one". remove returns the current value "uno". The map is then empty → `true`.',
    },
    {
      id: 'hm-e4',
      type: 'fill',
      level: 'basic',
      title: 'Complete the frequency count',
      prompt: 'Fill in the blank so `freq` holds the count of every character in `s`.',
      code: `Map<Character, Integer> freq = new HashMap<>();
for (char c : s.toCharArray()) {
    freq.put(c, [[0]]);
}`,
      blanks: [
        {
          accept: ['freq.getOrDefault(c, 0) + 1', '1 + freq.getOrDefault(c, 0)', 'freq.getOrDefault(c,0)+1'],
          wrong: {
            'freq.get(c) + 1': 'For the first occurrence of a character, `freq.get(c)` is `null`. Adding 1 to `null` throws a `NullPointerException`. Use `getOrDefault(c, 0)`.',
            'freq.getOrDefault(c, 1)': 'With default 1 and no `+ 1`, every count would stay at 1 (or be off by one). Read the old count (default 0) and add 1.',
            'freq.getOrDefault(c, 1) + 1': 'A new character would be stored as 2. The default for "not seen yet" should be 0.',
            '1': 'This sets every count to 1 instead of increasing it.',
          },
          placeholder: 'new count',
        },
      ],
      hints: ['Read the old count. If the character is new, treat the old count as 0.', 'Which method returns a default value when the key is missing?'],
      explain: '`freq.getOrDefault(c, 0) + 1` reads the old count (0 if new) and adds one occurrence.',
    },
    {
      id: 'hm-e5',
      type: 'fill',
      level: 'basic',
      title: 'Iterate keys and values together',
      prompt: 'Complete the loop so it prints every entry as `key -> value`.',
      code: `Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 82);
for (Map.Entry<String, Integer> e : [[0]]) {
    System.out.println(e.[[1]] + " -> " + e.[[2]]);
}`,
      blanks: [
        {
          accept: ['scores.entrySet()'],
          wrong: {
            'scores.keySet()': '`keySet()` gives `String` keys, not `Map.Entry` objects, so `e.getValue()` would not exist.',
            'scores.values()': '`values()` gives only the `Integer` values.',
            'scores': 'A Map itself is not iterable. Ask it for a view: `entrySet()`, `keySet()` or `values()`.',
          },
          placeholder: 'collection',
        },
        { accept: ['getKey()'], wrong: { 'key': '`Map.Entry` exposes methods, not fields. Use `getKey()`.', 'getKey': 'Methods need parentheses: `getKey()`.' }, placeholder: 'key' },
        { accept: ['getValue()'], wrong: { 'value': 'Use the method `getValue()`.', 'getValue': 'Methods need parentheses: `getValue()`.' }, placeholder: 'value' },
      ],
      hints: ['Which view of a map contains `Map.Entry` objects?'],
      explain: '`entrySet()` returns `Map.Entry<K, V>` objects; each has `getKey()` and `getValue()`.',
    },
    {
      id: 'hm-e6',
      type: 'bug',
      level: 'basic',
      title: 'Find the bug: counting characters',
      prompt: 'This method throws an exception the first time it runs. Click the line with the bug, then choose the fix.',
      code: `public static Map<Character, Integer> countChars(String s) {
    Map<Character, Integer> freq = new HashMap<>();
    for (char c : s.toCharArray()) {
        freq.put(c, freq.get(c) + 1);
    }
    return freq;
}`,
      bugLine: 4,
      lineFeedback: {
        2: 'Creating the map is fine.',
        3: 'Looping over characters with `toCharArray()` is correct.',
        6: 'Returning the map is fine.',
      },
      fixes: [
        { text: '`freq.put(c, freq.getOrDefault(c, 0) + 1);`', correct: true, feedback: 'Correct. A new character now starts from 0 instead of `null`.' },
        { text: '`freq.put(c, 1);`', feedback: 'No exception now, but every count would be reset to 1 on each occurrence. "banana" would give a=1.' },
        { text: '`freq.get(c)++;`', feedback: 'This does not compile: you cannot increment the result of a method call. It also would not store anything.' },
        { text: '`if (freq.containsKey(c)) freq.put(c, freq.get(c) + 1);`', feedback: 'This never inserts the first occurrence, so the map stays empty forever.' },
      ],
      hints: ['What does `freq.get(c)` return the first time a character is seen?'],
      explain: 'On the first occurrence `freq.get(c)` is `null`; `null + 1` unboxes `null` → `NullPointerException`. `getOrDefault(c, 0)` fixes it.',
    },
    {
      id: 'hm-e7',
      type: 'trace',
      level: 'basic',
      title: 'Dry run: count "abca"',
      prompt: 'Trace the frequency loop on `s = "abca"`. After each iteration, fill in `freq.get(\'a\')` and `freq.size()`.',
      code: `Map<Character, Integer> freq = new HashMap<>();
for (char c : s.toCharArray()) {
    freq.put(c, freq.getOrDefault(c, 0) + 1);
}`,
      columns: [
        { key: 'c', label: 'c', given: true },
        { key: 'a', label: "freq.get('a')" },
        { key: 'size', label: 'freq.size()' },
      ],
      rows: [
        { c: "'a'", a: '1', size: '1' },
        { c: "'b'", a: '1', size: '2' },
        { c: "'c'", a: '1', size: '3' },
        { c: "'a'", a: '2', size: '3' },
      ],
      cellFeedback: {
        size: 'size() counts distinct keys. A repeated character updates its value but does not add a new key.',
        a: "Only an 'a' changes the count of 'a'. Other characters leave it unchanged.",
      },
      explain: "The count of 'a' changes only on iterations 1 and 4. The size grows only when a new key appears, so the final 'a' does not increase it.",
    },
    {
      id: 'hm-e8',
      type: 'choose',
      level: 'intermediate',
      title: 'Two Sum: what happens next?',
      prompt: `We are solving Two Sum with a map from **value → index**. \`nums = [3, 8, 4, 6]\`, \`target = 10\`.

We have processed indexes 0 and 1, so \`seen = {3=0, 8=1}\`. Now \`i = 2\` and \`nums[i] = 4\`. What does the algorithm do?`,
      state: { array: { values: [3, 8, 4, 6], highlight: [2], pointers: { i: 2 } }, map: { entries: [[3, 0], [8, 1]] } },
      options: [
        { text: 'Look for `10 - 4 = 6` in `seen`. It is not there, so store `4 → 2` and move on.', correct: true, feedback: 'Correct. We look for the complement among earlier values; it is missing, so we record the current value for later elements.' },
        { text: 'Look for `4` in `seen`.', feedback: 'We need a number that *adds* to 4 to make 10. That is the complement `10 - 4 = 6`, not 4 itself.' },
        { text: 'Return `[1, 2]` because 8 + 4 is close to 10.', feedback: 'Two Sum needs an exact sum. 8 + 4 = 12 ≠ 10.' },
        { text: 'Store `4 → 2` first, then look for 6.', feedback: 'Here it happens to give the same result, but inserting first is a bad habit: when `nums[i] = target / 2`, the element could pair with itself.' },
      ],
      hints: ['Two Sum asks: which earlier number would complete the sum?'],
      explain: 'At each index: compute `need = target - nums[i]`, check `seen`, then insert `nums[i] → i`. At i = 3, need = 4, which is in `seen` at index 2 → answer `[2, 3]`.',
    },
    {
      id: 'hm-e9',
      type: 'compare',
      level: 'intermediate',
      title: 'Choose the approach',
      multi: true,
      prompt: 'Find the first non-repeating character in a string of up to **10⁵ lowercase letters**. Select **all** approaches that are efficient enough (roughly O(n)).',
      options: [
        { text: 'For each character, scan the whole string to count it (nested loops).', feedback: 'O(n²): up to 10¹⁰ steps for n = 10⁵, which is far too slow.' },
        { text: '`HashMap<Character, Integer>` counts in pass 1, then find the first count of 1 in pass 2.', correct: true, feedback: 'O(n) time, O(1) extra space (at most 26 keys).' },
        { text: '`int[26]` counts using `c - \'a\'` as the index, then a second pass.', correct: true, feedback: 'Also O(n). With a known small alphabet, an array is even lighter than a map.' },
        { text: 'Sort the characters, then find a character that appears once.', feedback: 'Sorting loses the original order, so you cannot tell which unique character came *first*.' },
      ],
      hints: ['Two of these are correct.'],
      explain: 'Counting first, then scanning in original order is O(n). When keys are a small fixed range (26 letters), an `int[]` is the leaner version of the same idea.',
    },
    {
      id: 'hm-e10',
      type: 'predict',
      level: 'intermediate',
      title: 'Counting equal pairs',
      run: 'main',
      code: `int[] nums = {1, 2, 1, 2, 1};
Map<Integer, Integer> seen = new HashMap<>();
int pairs = 0;
for (int x : nums) {
    pairs += seen.getOrDefault(x, 0);
    seen.put(x, seen.getOrDefault(x, 0) + 1);
}
System.out.println(pairs);`,
      answer: '4',
      wrong: {
        '2': 'Each new 1 pairs with **every** earlier 1. The third 1 (index 4) forms 2 pairs, not 1.',
        '3': 'Count again: 1s give 0+1+2 = 3 pairs, and 2s give 0+1 = 1 pair. Total 4.',
        '5': 'Pairs are added *before* incrementing the count, so an element never pairs with itself.',
      },
      hints: ['When you meet x, it pairs with every earlier x. How many earlier x are there?'],
      explain: 'Pairs from 1s: index 2 pairs with index 0 (1), index 4 pairs with 0 and 2 (2) → 3. Pairs from 2s: index 3 pairs with index 1 → 1. Total 4.',
    },
    {
      id: 'hm-e11',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern',
      prompt: 'Problem: "Given a list of email addresses, return the domain that occurs most often." Which pattern applies?',
      options: [
        { text: 'Frequency counting: map from domain → count, then pick the largest count.', correct: true, feedback: 'Yes. "Occurs most often" is a frequency question. Extract the domain as the key.' },
        { text: 'Two Sum complement lookup.', feedback: 'There is no target sum or pairing here.' },
        { text: 'Prefix sum + map.', feedback: 'Prefix sums are about running totals over ranges, which do not apply here.' },
        { text: 'Binary search.', feedback: 'Nothing is sorted and we are not searching for a threshold.' },
      ],
      explain: 'Signal: "most often" → count occurrences. The twist is that the key is computed (`email.substring(email.indexOf(\'@\') + 1)`). The pattern is still frequency counting.',
    },
    {
      id: 'hm-e12',
      type: 'optimize',
      level: 'intermediate',
      title: 'Optimise: contains a pair with difference k',
      prompt: 'This method checks whether any two numbers differ by exactly `k` (k > 0). It is O(n²). Which change makes it O(n)?',
      code: `boolean hasDiff(int[] nums, int k) {
    for (int i = 0; i < nums.length; i++)
        for (int j = 0; j < nums.length; j++)
            if (i != j && nums[i] - nums[j] == k) return true;
    return false;
}`,
      options: [
        { text: 'One pass with a HashSet `seen`: for each x, return true if `seen` contains `x - k` or `x + k`; then add x.', correct: true, feedback: 'Correct. Both directions are checked against earlier values, so every pair is found exactly when its second element arrives. O(n) time, O(n) space.' },
        { text: 'Start the inner loop at `j = i + 1`.', feedback: 'This halves the work but it is still O(n²). It also misses pairs where the later element is smaller, unless you check both `nums[i] - nums[j]` and `nums[j] - nums[i]`.' },
        { text: 'Sort, then binary search for `nums[i] + k` for each i.', feedback: 'That works but is O(n log n), not O(n). It is a valid alternative when extra memory is restricted.' },
        { text: 'Use a HashMap from value to index and check only `x + k`.', feedback: 'Checking only `x + k` against *earlier* values misses pairs where the larger number comes first. Check `x - k` too.' },
      ],
      hints: ['The inner loop searches for a specific value. Which structure answers "have I seen value v?" in O(1)?'],
      explain: 'The inner loop is a search for `x - k` (or `x + k`). Remember earlier values in a HashSet and the search becomes O(1).',
    },
  ],

  revision: [
    { q: 'What does `put` return when the key already exists?', a: 'The previous value that was replaced. For a new key it returns `null`.' },
    { q: 'What does `get` return for a missing key, and how do you avoid problems with it?', a: '`null`. Use `getOrDefault(key, default)` when you need a number.' },
    { q: 'Average and worst-case time of `get` / `put`?', a: 'O(1) average. Worst case is a degraded bucket; Java 8+ treeifies long chains, giving O(log n).' },
    { q: 'How do you iterate keys and values together efficiently?', a: '`for (Map.Entry<K, V> e : map.entrySet())` with `e.getKey()` / `e.getValue()`.' },
    { q: 'When do you use a HashSet instead of a HashMap?', a: 'When you only need to know *whether* you saw something, not any extra data about it.' },
    { q: 'In Two Sum, why check for the complement before inserting the current number?', a: 'So an element cannot pair with itself, and so we only match against earlier elements.' },
    { q: 'What problem signal suggests prefix sum + HashMap?', a: 'Counting subarrays whose sum equals k (especially when negatives make sliding window invalid).' },
    { q: 'Why is `map.get(a) == map.get(b)` risky for Integer values?', a: '`==` compares object references; it only works by luck for cached values -128..127. Use `.equals()`.' },
  ],

  keyIdeas: [
    { idea: 'Stores key-value pairs', keywords: ['key', 'value', 'pair'] },
    { idea: 'Keys are unique (put replaces)', keywords: ['unique', 'replace', 'overwrite', 'duplicate key'] },
    { idea: 'Fast average lookup', keywords: ['o(1)', 'constant', 'fast', 'quick'] },
    { idea: 'Uses hashing / buckets', keywords: ['hash', 'bucket'] },
    { idea: 'No guaranteed order', keywords: ['order'] },
    { idea: 'Used for counting / remembering', keywords: ['count', 'frequen', 'remember', 'seen'] },
  ],
  modelExplanation:
    'A HashMap stores key-value pairs. Each key is unique, so putting an existing key replaces its value. Java hashes the key to find a bucket, which makes put, get and containsKey O(1) on average, instead of searching like an array. It keeps no guaranteed order. In DSA it is mostly used to count frequencies or to remember something about elements seen earlier (like an index), which turns nested-loop searches into a single pass.',
};
