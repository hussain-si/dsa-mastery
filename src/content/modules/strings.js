export default {
  id: 'strings',
  topicId: 'strings',
  title: 'Java Strings',
  subtitle: 'Immutable text, character arithmetic, StringBuilder, and the string patterns used in interviews.',
  estimatedMinutes: 65,
  objectives: [
    'Read characters and substrings with correct, half-open index ranges',
    'Compare strings correctly with equals (and know why == is wrong)',
    'Explain immutability and use StringBuilder to build strings in O(n)',
    'Use character arithmetic (c - \'a\') to count letters in an int[26]',
    'Recognise string patterns: counting, two indices, signatures, word splitting',
  ],
  sections: [
    {
      id: 'what',
      step: 'concept',
      title: 'What is a String?',
      blocks: [
        {
          type: 'text',
          md: `A **String** is a sequence of characters. You can think of it as a read-only array of \`char\`: each character has an index starting at **0**, and \`length()\` tells you how many there are.

The most important fact about Java strings: they are **immutable**. Once a String is created, its characters never change. Methods like \`toUpperCase()\` or \`replace()\` return a **new** String and leave the original untouched.`,
        },
        {
          type: 'code',
          title: 'Reading characters',
          run: 'main',
          code: `String s = "hello";
System.out.println(s.length());
System.out.println(s.charAt(1));
System.out.println(s.substring(1, 4));
System.out.println(s.indexOf('l'));
System.out.println(s.indexOf("lo"));`,
          output: `5
e
ell
2
3`,
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'char vs String',
          md: "`'a'` (single quotes) is a `char`, a single 16-bit character that behaves like a small number. `\"a\"` (double quotes) is a `String` object. `s.charAt(i)` returns a `char`.",
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Half-open ranges',
          md: '`substring(begin, end)` includes `begin` and **excludes** `end`, so its length is `end - begin`. The same convention appears in `Arrays.copyOfRange` and most Java APIs.',
        },
      ],
      alt: [
        {
          type: 'text',
          md: 'Picture a **necklace of letter beads** sealed in glass. You can look at any bead by its position, count the beads, or copy part of the necklace into a new one, but you cannot change a bead inside the glass. To "change" it, you make a new necklace. A `StringBuilder` is a necklace on an open string: you can add, remove and swap beads freely, then seal it with `toString()`.',
        },
      ],
    },
    {
      id: 'why',
      step: 'why',
      title: 'Why strings need special care',
      blocks: [
        {
          type: 'text',
          md: `Text processing is everywhere: parsing input, validating data, searching. In DSA problems, strings are usually just arrays of characters with a few traps:

1. **Comparison:** \`==\` checks whether two variables refer to the same object, not whether the text is equal.
2. **Immutability:** building a string with \`+=\` inside a loop copies the whole string every time, which is O(n²) in total.
3. **Characters are numbers:** \`'d' - 'a'\` is \`3\`. This turns letters into array indexes, the basis of fast letter counting.`,
        },
        {
          type: 'code',
          title: '== compares references, equals compares text',
          run: 'main',
          code: `String a = "java";
String c = new String("java");
String d = "ja";
String e = d + "va";          // built at runtime: a new object
System.out.println(a == c);
System.out.println(a == e);
System.out.println(a.equals(e));`,
          output: `false
false
true`,
        },
        {
          type: 'code',
          title: 'Why += in a loop is slow',
          run: 'main',
          code: `String s = "";
for (int i = 0; i < 5; i++) s += i;          // copies s every time
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) sb.append(i);    // appends in place
System.out.println(s + " " + sb);`,
          output: '01234 01234',
          note: 'Both print the same text. For n characters, `+=` copies 1 + 2 + … + n characters: O(n²). `StringBuilder.append` is amortised O(1) per call: O(n) total.',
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
              name: 'equals / equalsIgnoreCase / compareTo',
              returns: 'boolean / boolean / int',
              md: '`compareTo` returns a negative number, 0, or a positive number for dictionary order.',
              run: 'main',
              code: `System.out.println("Code".equals("code"));
System.out.println("Code".equalsIgnoreCase("code"));
System.out.println("apple".compareTo("banana") < 0);`,
              output: `false
true
true`,
            },
            {
              name: 'toCharArray / new String(char[]) / String.valueOf',
              returns: 'char[] / String / String',
              md: 'Convert to a char array to sort or modify characters, then back to a String.',
              run: 'main',
              code: `char[] cs = "cab".toCharArray();
Arrays.sort(cs);
System.out.println(new String(cs));
System.out.println(String.valueOf(42) + 1);`,
              output: `abc
421`,
            },
            {
              name: 'split / trim / String.join',
              returns: 'String[] / String / String',
              md: '`split` takes a **regular expression**; `"\\\\s+"` means "one or more spaces". Trim first to avoid an empty first word.',
              run: 'main',
              code: `String line = "  the quick  brown fox ";
String[] words = line.trim().split("\\\\s+");
System.out.println(words.length);
System.out.println(words[1]);
System.out.println(String.join("-", words));`,
              output: `4
quick
the-quick-brown-fox`,
            },
            {
              name: 'StringBuilder: append, reverse, setCharAt, insert, toString',
              returns: 'StringBuilder (chainable)',
              md: 'A mutable sequence of characters. Use it whenever you build or modify text step by step.',
              run: 'main',
              code: `StringBuilder sb = new StringBuilder();
sb.append("ab").append('c').append(42);
System.out.println(sb.toString());
sb.reverse();
System.out.println(sb);
sb.setCharAt(0, 'X');
sb.insert(1, "-");
System.out.println(sb + " " + sb.length());`,
              output: `abc42
24cba
X-4cba 6`,
            },
            {
              name: "Character arithmetic and Character helpers",
              returns: 'int / char / boolean',
              md: "`c - 'a'` maps 'a'..'z' to 0..25. Adding to a char gives an `int`; cast back with `(char)`.",
              run: 'main',
              code: `char c = 'd';
System.out.println(c - 'a');
System.out.println((char) ('a' + 4));
System.out.println(c + 1);
System.out.println((char) (c + 1));
System.out.println(Character.isDigit('7') + " " + Character.isLetter('7'));
System.out.println(Character.toLowerCase('Q'));`,
              output: `3
e
101
e
true false
q`,
            },
          ],
        },
        { type: 'viz', name: 'string-index' },
        { type: 'exercise', id: 'str-e1' },
        { type: 'exercise', id: 'str-e2' },
        { type: 'exercise', id: 'str-e3' },
        { type: 'exercise', id: 'str-e4' },
      ],
      exercises: ['str-e1', 'str-e2', 'str-e3', 'str-e4'],
    },
    {
      id: 'examples',
      step: 'examples',
      title: 'Step-by-step examples',
      blocks: [
        { type: 'heading', text: 'Example 1: count vowels (case-insensitive)' },
        {
          type: 'code',
          run: 'main',
          code: `String s = "Programming in Java";
int vowels = 0;
for (int i = 0; i < s.length(); i++) {
    char c = Character.toLowerCase(s.charAt(i));
    if ("aeiou".indexOf(c) >= 0) vowels++;
}
System.out.println(vowels);`,
          output: '6',
          note: '`"aeiou".indexOf(c) >= 0` is a compact membership test for a small set of characters.',
        },
        { type: 'heading', text: 'Example 2: letter counts with int[26]' },
        {
          type: 'code',
          run: 'main',
          code: `String s = "banana";
int[] count = new int[26];
for (char c : s.toCharArray()) count[c - 'a']++;
System.out.println(count[0] + " " + count[1] + " " + count['n' - 'a']);`,
          output: '3 1 2',
          note: "For lowercase letters, an `int[26]` is the fastest frequency table: index `c - 'a'`, O(1) per update, fixed O(1) memory.",
        },
        { type: 'heading', text: 'Example 3: reverse with StringBuilder' },
        {
          type: 'code',
          run: 'main',
          code: `String s = "stressed";
String r = new StringBuilder(s).reverse().toString();
System.out.println(r);
System.out.println(s.equals(r));`,
          output: `desserts
false`,
        },
      ],
    },
    {
      id: 'dryrun',
      step: 'dryrun',
      title: 'Dry run: palindrome check with two indices',
      blocks: [
        {
          type: 'text',
          md: 'A palindrome reads the same forwards and backwards. Instead of building a reversed copy (O(n) extra space), compare characters from both ends and move inward.',
        },
        {
          type: 'dryrun',
          code: `int i = 0, j = s.length() - 1;
while (i < j) {
    if (s.charAt(i) != s.charAt(j)) return false;
    i++;
    j--;
}
return true;`,
          input: 's = "racecar"',
          steps: [
            { line: 1, note: 'i at the first character, j at the last.', vars: { i: 0, j: 6 }, array: { values: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], pointers: { i: 0, j: 6 } } },
            { line: 3, note: "s[0] = 'r' and s[6] = 'r' match.", vars: { i: 0, j: 6 }, array: { values: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], ok: [0, 6], pointers: { i: 0, j: 6 } } },
            { line: 3, note: "Move inward: s[1] = 'a', s[5] = 'a' match.", vars: { i: 1, j: 5 }, array: { values: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], ok: [1, 5], pointers: { i: 1, j: 5 } } },
            { line: 3, note: "s[2] = 'c', s[4] = 'c' match.", vars: { i: 2, j: 4 }, array: { values: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], ok: [2, 4], pointers: { i: 2, j: 4 } } },
            { line: 2, note: 'i = 3, j = 3: i < j is false. The middle character needs no partner.', vars: { i: 3, j: 3 }, array: { values: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], pointers: { i: 3, j: 3 } } },
            { line: 7, note: 'No mismatch found: return true. We compared n/2 pairs: O(n) time, O(1) extra space.', vars: { i: 3, j: 3 }, array: { values: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], ok: [0, 1, 2, 3, 4, 5, 6] }, output: 'true' },
          ],
        },
      ],
    },
    {
      id: 'guided',
      step: 'guided',
      title: 'Guided exercises',
      blocks: [
        { type: 'exercise', id: 'str-e5' },
        { type: 'exercise', id: 'str-e6' },
        { type: 'exercise', id: 'str-e7' },
        { type: 'exercise', id: 'str-e8' },
      ],
      exercises: ['str-e5', 'str-e6', 'str-e7', 'str-e8'],
    },
    {
      id: 'patterns',
      step: 'pattern',
      title: 'String problem-solving patterns',
      blocks: [
        {
          type: 'table',
          columns: ['Pattern', 'Signal', 'Tool'],
          rows: [
            ['Character counting', '"anagram", "same letters", "most frequent letter"', "`int[26]` with `c - 'a'` (or a HashMap for wider alphabets)"],
            ['Two indices', '"palindrome", "reverse", "compare from both ends"', '`i` from the left, `j` from the right'],
            ['Building output', '"compress", "encode", "join"', '`StringBuilder`'],
            ['Signature / canonical form', '"group equivalent strings"', 'Sorted characters or a count key'],
            ['Word processing', '"words", "sentence"', '`trim().split("\\\\s+")`'],
            ['Subsequence matching', '"characters in order, not necessarily adjacent"', 'One index per string, advance on match'],
          ],
        },
        {
          type: 'transfer',
          title: 'Transfer: the same ideas in new problems',
          items: [
            { title: 'Letter counts → Valid Anagram', problemId: 'valid-anagram', same: 'int[26] counting.', changes: 'Increment for one string, decrement for the other; all zeros means anagram.' },
            { title: 'Palindrome check → Is Subsequence', problemId: 'is-subsequence', same: 'Index pointers walking through strings.', changes: 'Both pointers move forward; only one moves on a mismatch.' },
            { title: 'StringBuilder → String Compression', problemId: 'string-compression', same: 'Build output with append.', changes: 'Count runs of equal characters while scanning.' },
            { title: 'Reverse → Reverse Words', problemId: 'reverse-words', same: 'Reverse order.', changes: 'The units are words, not characters: split first.' },
          ],
        },
        { type: 'exercise', id: 'str-e9' },
        { type: 'exercise', id: 'str-e10' },
      ],
      exercises: ['str-e9', 'str-e10'],
    },
    {
      id: 'solutions',
      step: 'solutions',
      title: 'Multiple solutions: Valid Anagram',
      blocks: [
        { type: 'text', md: 'Sorting, counting with an array, and counting with a map all solve Valid Anagram. Their trade-offs depend on the alphabet and the input size.' },
        { type: 'solutions', problemId: 'valid-anagram' },
      ],
    },
    {
      id: 'practice',
      step: 'practice',
      title: 'Independent practice',
      blocks: [{ type: 'problems', ids: ['valid-anagram', 'is-subsequence', 'reverse-words', 'longest-common-prefix', 'string-compression'] }],
      problems: ['valid-anagram', 'is-subsequence', 'reverse-words', 'longest-common-prefix', 'string-compression'],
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
            'Strings are **immutable**; every "modifying" method returns a new String.',
            'Compare text with `equals`, never `==`.',
            '`substring(b, e)` is half-open: it includes b and excludes e.',
            'Build strings in loops with `StringBuilder` (O(n)), not `+=` (O(n²)).',
            "`c - 'a'` turns a lowercase letter into an index 0–25 for `int[26]` counting.",
          ],
        },
        {
          type: 'mistakes',
          items: [
            'Using `==` to compare strings.',
            'Calling `s.toUpperCase()` without assigning the result.',
            'Off-by-one with `substring` end indexes.',
            "`'a' + 1` is the int 98, not \"b\" or \"a1\". Cast with `(char)`.",
            '`split(" ")` on text with multiple spaces produces empty strings; use `trim().split("\\\\s+")`.',
          ],
        },
        { type: 'revision' },
        { type: 'explain' },
      ],
    },
  ],

  exercises: [
    {
      id: 'str-e1',
      type: 'predict',
      level: 'basic',
      title: 'substring, indexOf, charAt',
      run: 'main',
      code: `String s = "algorithm";
System.out.println(s.substring(2, 5));
System.out.println(s.indexOf('r'));
System.out.println(s.charAt(s.length() - 1));`,
      answer: `gor
4
m`,
      wrong: {
        'gori\n4\nm': '`substring(2, 5)` excludes index 5, so it has 5 − 2 = 3 characters.',
        'lgo\n4\nm': 'Index 2 is the third character (a=0, l=1, g=2).',
        'gor\n5\nm': "Count again: a0 l1 g2 o3 r4. 'r' is at index 4.",
      },
      hints: ['Write the indexes under each letter: a0 l1 g2 o3 r4 i5 t6 h7 m8.'],
      explain: 'substring(2,5) = indexes 2,3,4 = "gor"; first r is at 4; the last index is length − 1 = 8 → m.',
    },
    {
      id: 'str-e2',
      type: 'predict',
      level: 'basic',
      title: '== versus equals',
      run: 'main',
      code: `String a = "code";
String b = new String("code");
System.out.println(a == b);
System.out.println(a.equals(b));
System.out.println(a.equals("Code"));
System.out.println(a.equalsIgnoreCase("Code"));`,
      answer: `false
true
false
true`,
      wrong: {
        'true\ntrue\nfalse\ntrue': '`new String(...)` always creates a new object, so `a == b` compares two different references: false.',
        'false\ntrue\ntrue\ntrue': '`equals` is case-sensitive: "code" and "Code" differ.',
      },
      hints: ['`==` asks "same object?"; `equals` asks "same characters?"'],
      explain: 'Different objects → `==` false; same text → `equals` true; case differs → false; ignoring case → true.',
    },
    {
      id: 'str-e3',
      type: 'fill',
      level: 'basic',
      title: 'Count letters with int[26]',
      prompt: 'Complete the index so `count[0]` counts the letter a, `count[1]` the letter b, and so on.',
      code: `int[] count = new int[26];
for (char c : word.toCharArray()) {
    count[[[0]]]++;
}`,
      blanks: [
        {
          accept: ["c - 'a'", "c-'a'"],
          wrong: {
            c: "A char used as an index is its numeric code: 'a' is 97, which is outside 0..25.",
            "c - 'A'": "That maps uppercase letters. For lowercase letters subtract 'a'.",
            "'a' - c": 'This gives negative numbers. Subtract in the other order.',
            "c - 97": "This works numerically, but `c - 'a'` says what it means. Use the character literal.",
          },
          placeholder: 'index',
        },
      ],
      hints: ["What number is 'a' − 'a'? And 'c' − 'a'?"],
      explain: "Letters are consecutive codes, so `c - 'a'` maps a→0, b→1, …, z→25.",
    },
    {
      id: 'str-e4',
      type: 'predict',
      level: 'basic',
      title: 'Immutability',
      run: 'main',
      code: `String s = "data";
s.toUpperCase();
s.concat("!");
System.out.println(s);
s = s.replace('a', 'o');
System.out.println(s);`,
      answer: `data
doto`,
      wrong: {
        'DATA!\ndoto': '`toUpperCase()` and `concat()` return new strings, and those results were thrown away. `s` still refers to "data".',
        'DATA\nDOTO': 'The uppercase result was never assigned back to `s`.',
        'data\ndota': '`replace(char, char)` replaces **every** occurrence.',
      },
      hints: ['Which lines assign a result back to `s`?'],
      explain: 'Only the `s = s.replace(...)` line changes what `s` refers to. Unassigned results are discarded.',
    },
    {
      id: 'str-e5',
      type: 'bug',
      level: 'intermediate',
      title: 'Find the bug: counting a word',
      prompt: 'This method sometimes returns 0 even when the word is present (for example when `target` was read from user input). Find the bug.',
      code: `static int countWord(String[] words, String target) {
    int count = 0;
    for (int i = 0; i < words.length; i++) {
        if (words[i] == target) count++;
    }
    return count;
}`,
      bugLine: 4,
      lineFeedback: { 3: 'The loop bounds are correct.', 5: 'Returning the count is fine.' },
      fixes: [
        { text: '`if (words[i].equals(target)) count++;`', correct: true, feedback: 'Correct. `equals` compares characters, not object identity.' },
        { text: '`if (words[i].contains(target)) count++;`', feedback: '`contains` matches substrings: "cat" would match "category".' },
        { text: '`if (words[i].hashCode() == target.hashCode()) count++;`', feedback: 'Different strings can share a hash code, so this can count wrong words.' },
        { text: '`if (words[i].compareTo(target) == 1) count++;`', feedback: '`compareTo` returns 0 for equal strings; positive values mean "comes after".' },
      ],
      hints: ['Strings created at runtime are different objects even when the text matches.'],
      explain: '`==` compares references. Strings from input or concatenation are new objects, so `==` is false even when the text matches.',
    },
    {
      id: 'str-e6',
      type: 'trace',
      level: 'basic',
      title: 'Dry run: shift letters by one',
      prompt: "For each character, fill in `c - 'a'` and the shifted letter `(char) ('a' + (c - 'a' + 1) % 26)`.",
      code: `for (char c : "azy".toCharArray()) {
    int idx = c - 'a';
    char shifted = (char) ('a' + (idx + 1) % 26);
}`,
      columns: [
        { key: 'c', label: 'c', given: true },
        { key: 'idx', label: "c - 'a'" },
        { key: 'sh', label: 'shifted' },
      ],
      rows: [
        { c: "'a'", idx: '0', sh: 'b' },
        { c: "'z'", idx: '25', sh: 'a' },
        { c: "'y'", idx: '24', sh: 'z' },
      ],
      cellFeedback: { idx: "Letters are consecutive: 'z' − 'a' = 25.", sh: '`% 26` wraps 26 back to 0, so z shifts to a.' },
      explain: 'Map to 0–25, add 1, wrap with % 26, map back to a letter.',
    },
    {
      id: 'str-e7',
      type: 'compare',
      level: 'intermediate',
      title: 'Building a long string',
      prompt: 'You build a result string of up to 10⁵ characters, one character per loop iteration. Which approach is O(n) overall?',
      options: [
        { text: '`StringBuilder sb`; `sb.append(c)` each iteration; `sb.toString()` at the end.', correct: true, feedback: 'Correct. Appends are amortised O(1).' },
        { text: '`result += c` each iteration.', feedback: 'Each `+=` creates a new String and copies everything: 1 + 2 + … + n = O(n²).' },
        { text: '`result = result.concat(String.valueOf(c))`', feedback: 'Same problem as `+=`: a full copy every time.' },
        { text: '`result = String.format("%s%c", result, c)`', feedback: 'Also copies the whole string each time, and formatting is slow.' },
      ],
      explain: 'Immutable strings must be copied to "grow". StringBuilder keeps a resizable buffer and grows it geometrically.',
    },
    {
      id: 'str-e8',
      type: 'predict',
      level: 'intermediate',
      title: 'char arithmetic and concatenation order',
      run: 'main',
      code: `char c = 'A';
System.out.println(c + 1);
System.out.println("" + c + 1);
System.out.println(1 + 2 + "3" + 4 + 5);`,
      answer: `66
A1
3345`,
      wrong: {
        'B\nA1\n3345': "`c + 1` is numeric addition: 'A' is 65, so the result is the int 66. Cast with `(char)` to get 'B'.",
        '66\nB\n3345': 'Evaluated left to right: `"" + c` is "A" (a String), then + 1 appends "1".',
        '66\nA1\n12345': '`1 + 2` happens first (both ints) = 3; after that, everything is string concatenation.',
        '66\nA1\n339': 'Once the expression becomes a String ("33"), `+ 4 + 5` appends "4" and "5"; it does not add 9.',
      },
      hints: ['`+` is evaluated left to right. It is numeric until one side is a String.'],
      explain: "'A' + 1 = 66 (int). \"\" + 'A' + 1 = \"A1\". 1 + 2 = 3, then \"3\" + \"3\" + \"4\" + \"5\" = \"3345\".",
    },
    {
      id: 'str-e9',
      type: 'mcq',
      level: 'intermediate',
      title: 'Recognise the pattern',
      prompt: '"Return true if a lowercase sentence contains every letter a–z at least once." What is the simplest efficient approach?',
      options: [
        { text: "A `boolean[26]` (or `int[26]`) marked with `c - 'a'`, then check all 26 are set.", correct: true, feedback: 'Yes: fixed alphabet → array counting, O(n) time, O(1) space.' },
        { text: 'Sort the characters and compare with "abc…z".', feedback: 'Duplicates and spaces break a direct comparison, and sorting is O(n log n).' },
        { text: 'For each letter a–z, call `sentence.indexOf(letter)`.', feedback: 'Works (26 scans = O(26n) = O(n)), but the single-pass array is simpler and faster.' },
        { text: 'Two pointers from both ends.', feedback: 'Order is irrelevant here; we only need presence.' },
      ],
      explain: 'Presence/count over a small known alphabet is the int[26] pattern.',
    },
    {
      id: 'str-e10',
      type: 'compare',
      level: 'intermediate',
      title: 'Choose the anagram check',
      prompt: 'Check whether `t` is an anagram of `s` (lowercase letters, length up to 10⁵). Which approach is **O(n) time and O(1) extra space**?',
      options: [
        { text: "`int[26]`: +1 for each char of s, −1 for each char of t; all zero → anagram.", correct: true, feedback: 'Correct: one counter array of fixed size.' },
        { text: 'Sort both char arrays and compare.', feedback: 'Correct answer but O(n log n) time and O(n) space for the char arrays.' },
        { text: '`HashMap<Character, Integer>` counts.', feedback: 'O(n) time; space is O(k) for k distinct letters (≤ 26 here), but with more overhead than an array. Prefer it for large alphabets (Unicode).' },
        { text: 'Check that every char of t appears somewhere in s with `indexOf`.', feedback: 'Wrong: it ignores counts ("aab" vs "abb") and is O(n²).' },
      ],
      explain: 'With a fixed alphabet, a counter array is the cheapest exact multiset comparison.',
    },
  ],

  revision: [
    { q: 'What does "immutable" mean for String, and what is the consequence?', a: 'Its characters never change; methods return new Strings. Building text with += in a loop is O(n²); use StringBuilder.' },
    { q: 'How do you compare two strings for equal text?', a: '`a.equals(b)` (or `equalsIgnoreCase`). `==` compares references.' },
    { q: 'What is `s.substring(2, 5).length()`?', a: '3 (end index is excluded).' },
    { q: "What is `'c' - 'a'`, and why is it useful?", a: '2. It maps letters to 0–25 so they can index an int[26].' },
    { q: 'What does `"" + \'A\' + 1` evaluate to? And `\'A\' + 1`?', a: '"A1" (string concatenation) and 66 (int arithmetic).' },
    { q: 'How do you split a sentence with irregular spacing into words?', a: '`s.trim().split("\\\\s+")`.' },
  ],
  keyIdeas: [
    { idea: 'Sequence of characters with indexes', keywords: ['character', 'char', 'index', 'sequence'] },
    { idea: 'Immutable', keywords: ['immutable', 'cannot change', "can't change", 'new string'] },
    { idea: 'Use StringBuilder for building', keywords: ['stringbuilder', 'builder'] },
    { idea: 'Compare with equals', keywords: ['equals'] },
    { idea: 'Characters as numbers / counting', keywords: ["- 'a'", 'int[26]', 'count', 'ascii', 'number'] },
  ],
  modelExplanation:
    "A String is an immutable sequence of characters indexed from 0. Because it cannot change, methods like toUpperCase return a new String, and building text with += in a loop copies the whole string every time (O(n²)), so StringBuilder is used instead. Strings must be compared with equals, because == only checks whether two references point to the same object. Characters are small numbers, so c - 'a' maps letters to 0–25, which lets an int[26] count letters in O(n).",
};
