export default [
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    topicId: 'strings',
    level: 'basic',
    patterns: ['frequency-counting', 'char-array-count'],
    statement: 'Given two strings `s` and `t` of lowercase letters, return `true` if `t` is an **anagram** of `s` (same letters with the same counts, in any order).',
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true' },
      { input: 's = "rat", t = "car"', output: 'false' },
      { input: 's = "aab", t = "abb"', output: 'false', explain: 'Same letters, different counts.' },
    ],
    constraints: ['1 ≤ s.length, t.length ≤ 5×10⁴', 'Lowercase English letters'],
    understand: { asking: 'Do s and t have identical letter counts?', input: 'Two lowercase strings.', output: 'A boolean.' },
    thinking: ['Different lengths can never be anagrams: check that first.', 'Anagrams have the same multiset of letters. Either sort both (equal sorted forms), or count letters.'],
    hints: ['What must be true about the lengths?', 'Count each letter of s; then "spend" the letters of t.'],
    solutions: [
      {
        id: 'sort',
        name: 'Sort both strings',
        idea: 'Anagrams become identical after sorting their characters.',
        code: `public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    char[] a = s.toCharArray();
    char[] b = t.toCharArray();
    Arrays.sort(a);
    Arrays.sort(b);
    return Arrays.equals(a, b);
}`,
        steps: ['Sort both char arrays.', '`Arrays.equals` compares element by element.'],
        time: 'O(n log n)',
        space: 'O(n) for the char arrays',
        pros: ['Works for any character set', 'Short'],
        cons: ['Slower than counting'],
        when: 'Quick to write; fine for moderate sizes.',
      },
      {
        id: 'count',
        name: 'int[26] counting (optimal)',
        idea: 'Increment for s, decrement for t; all counts must end at zero.',
        code: `public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;
        count[t.charAt(i) - 'a']--;
    }
    for (int c : count) {
        if (c != 0) return false;
    }
    return true;
}`,
        steps: ['Equal lengths let one loop handle both strings.', 'A non-zero count means one string has more of that letter.'],
        dryrun: {
          code: `int[] count = new int[26];
for (int i = 0; i < s.length(); i++) {
    count[s.charAt(i) - 'a']++;
    count[t.charAt(i) - 'a']--;
}
for (int c : count) {
    if (c != 0) return false;
}
return true;`,
          steps: [
            { line: 1, note: 's = "aab", t = "abb". Counts for a and b start at 0.', array: { values: [0, 0], labels: ['a', 'b'] } },
            { line: 4, note: "i = 0: s has 'a' (+1), t has 'a' (−1). Net 0.", vars: { i: 0 }, array: { values: [0, 0], labels: ['a', 'b'], highlight: [0] } },
            { line: 4, note: "i = 1: s 'a' (+1), t 'b' (−1).", vars: { i: 1 }, array: { values: [1, -1], labels: ['a', 'b'], highlight: [0, 1] } },
            { line: 4, note: "i = 2: s 'b' (+1), t 'b' (−1).", vars: { i: 2 }, array: { values: [1, -1], labels: ['a', 'b'], highlight: [1] } },
            { line: 7, note: "count['a'] = 1 ≠ 0: s has one more 'a' than t. Return false.", array: { values: [1, -1], labels: ['a', 'b'], bad: [0, 1] }, output: 'false' },
          ],
        },
        time: 'O(n)',
        space: 'O(1) (26 counters)',
        pros: ['Linear', 'Constant memory'],
        cons: ['Assumes a small fixed alphabet'],
        when: 'Lowercase (or any small known) alphabet.',
      },
      {
        id: 'map',
        name: 'HashMap counting',
        idea: 'Same as the array version, for arbitrary characters.',
        code: `public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    Map<Character, Integer> count = new HashMap<>();
    for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
    for (char c : t.toCharArray()) {
        int left = count.getOrDefault(c, 0) - 1;
        if (left < 0) return false;
        count.put(c, left);
    }
    return true;
}`,
        steps: ['Spend each letter of t; going below zero means t has an extra letter.', 'With equal lengths, no negatives implies all counts end at zero.'],
        time: 'O(n)',
        space: 'O(k), k distinct characters',
        pros: ['Handles Unicode'],
        cons: ['Map overhead'],
        when: 'Large or unknown alphabets.',
      },
    ],
    whyItWorks: 'Two strings are anagrams exactly when every letter occurs the same number of times in both. The counter array records count_s(c) − count_t(c) for each letter, so all zeros ⇔ equal counts.',
    mistakes: ['Skipping the length check in the map version (then extra letters in s go unnoticed).', 'Checking only that every character of t appears in s (ignores counts).'],
    edgeCases: ['Different lengths', 'Same letters, different counts', 'Identical strings'],
    variations: [{ title: 'Group Anagrams', note: 'Use a signature as a HashMap key.', problemId: 'group-anagrams' }, { title: 'Find all anagrams of p in s', note: 'Sliding window with counts.' }],
    transfer: { pattern: 'Frequency counting', same: 'Count letters.', changes: 'Compare two count tables (or count up and down in one).' },
    workspace: {
      javaSignature: 'public boolean isAnagram(String s, String t)',
      js: {
        fn: 'isAnagram',
        params: ['s', 't'],
        tests: [
          { args: ['anagram', 'nagaram'], expected: true },
          { args: ['rat', 'car'], expected: false },
          { args: ['aab', 'abb'], expected: false },
          { args: ['a', 'ab'], expected: false },
          { args: ['listen', 'silent'], expected: true },
        ],
        reference: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const c = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) { c[s.charCodeAt(i) - 97]++; c[t.charCodeAt(i) - 97]--; }
  return c.every((x) => x === 0);
}`,
      },
    },
  },

  {
    id: 'is-subsequence',
    title: 'Is Subsequence',
    topicId: 'strings',
    level: 'basic',
    patterns: ['two-pointers', 'greedy-matching'],
    statement: 'Return `true` if `s` is a **subsequence** of `t`: its characters appear in `t` in the same order, not necessarily next to each other.',
    examples: [
      { input: 's = "abc", t = "ahbgdc"', output: 'true' },
      { input: 's = "axc", t = "ahbgdc"', output: 'false' },
      { input: 's = "", t = "xyz"', output: 'true', explain: 'The empty string is a subsequence of every string.' },
    ],
    constraints: ['0 ≤ s.length ≤ 100', '0 ≤ t.length ≤ 10⁴'],
    understand: { asking: 'Can we delete some characters from t to get s?', input: 'Two strings.', output: 'A boolean.' },
    thinking: ['Match s from left to right. For each character of s, take its **earliest** possible match in t.', 'Taking the earliest match is always safe: it leaves the most of t for the remaining characters (greedy).'],
    hints: ['Use one index into s and one into t.', 'Which index moves on every step, and which only on a match?'],
    solutions: [
      {
        id: 'indexof',
        name: 'Chained indexOf',
        idea: 'Search for each character of s in t, starting after the previous match.',
        code: `public boolean isSubsequence(String s, String t) {
    int from = 0;
    for (char c : s.toCharArray()) {
        int idx = t.indexOf(c, from);
        if (idx == -1) return false;
        from = idx + 1;
    }
    return true;
}`,
        steps: ['`indexOf(c, from)` finds the earliest match at or after `from`.'],
        time: 'O(|t|) total (each search resumes where the last one ended)',
        space: 'O(1)',
        pros: ['Short'],
        cons: ['Hides the pointer logic'],
        when: 'Quick solution.',
      },
      {
        id: 'two-pointers',
        name: 'Two pointers',
        idea: '`i` walks s and advances only on a match; `j` walks t every step.',
        code: `public boolean isSubsequence(String s, String t) {
    int i = 0, j = 0;
    while (i < s.length() && j < t.length()) {
        if (s.charAt(i) == t.charAt(j)) i++;
        j++;
    }
    return i == s.length();
}`,
        steps: ['If all of s was matched, i reaches s.length().'],
        dryrun: {
          code: `int i = 0, j = 0;
while (i < s.length() && j < t.length()) {
    if (s.charAt(i) == t.charAt(j)) i++;
    j++;
}
return i == s.length();`,
          steps: [
            { line: 1, note: 's = "abc", t = "ahbgdc".', vars: { i: 0, j: 0 }, array: { values: ['a', 'h', 'b', 'g', 'd', 'c'], pointers: { j: 0 } } },
            { line: 3, note: "s[0]='a' == t[0]='a' → i = 1.", vars: { i: 1, j: 1 }, array: { values: ['a', 'h', 'b', 'g', 'd', 'c'], ok: [0], pointers: { j: 1 } } },
            { line: 3, note: "'b' vs 'h': no match, only j moves.", vars: { i: 1, j: 2 }, array: { values: ['a', 'h', 'b', 'g', 'd', 'c'], ok: [0], pointers: { j: 2 } } },
            { line: 3, note: "'b' == 'b' → i = 2.", vars: { i: 2, j: 3 }, array: { values: ['a', 'h', 'b', 'g', 'd', 'c'], ok: [0, 2], pointers: { j: 3 } } },
            { line: 3, note: "'c' vs 'g', 'c' vs 'd': no match.", vars: { i: 2, j: 5 }, array: { values: ['a', 'h', 'b', 'g', 'd', 'c'], ok: [0, 2], pointers: { j: 5 } } },
            { line: 6, note: "'c' == 'c' → i = 3 = s.length(). Return true.", vars: { i: 3, j: 6 }, array: { values: ['a', 'h', 'b', 'g', 'd', 'c'], ok: [0, 2, 5] }, output: 'true' },
          ],
        },
        time: 'O(|s| + |t|)',
        space: 'O(1)',
        pros: ['Clear invariant', 'Generalises to arrays'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Greedy: matching each character of s to its earliest possible position in t never hurts, because any later match leaves less of t for the rest. So if any embedding exists, the greedy one finds it.',
    mistakes: ['Moving i on every step.', 'Returning `j == t.length()` instead of checking i.'],
    edgeCases: ['Empty s → true', 'Empty t with non-empty s → false', 's longer than t'],
    variations: [{ title: 'Many s queries against one t', note: 'Store the positions of each letter in t and binary search the next position (Binary Search topic).' }],
    transfer: { pattern: 'Two pointers (same direction)', same: 'Indices walk forward through sequences.', changes: 'Two different sequences, and only one pointer moves conditionally.' },
    workspace: {
      javaSignature: 'public boolean isSubsequence(String s, String t)',
      js: {
        fn: 'isSubsequence',
        params: ['s', 't'],
        tests: [
          { args: ['abc', 'ahbgdc'], expected: true },
          { args: ['axc', 'ahbgdc'], expected: false },
          { args: ['', 'xyz'], expected: true },
          { args: ['a', ''], expected: false },
          { args: ['aaa', 'aa'], expected: false },
        ],
        reference: `function isSubsequence(s, t) {
  let i = 0;
  for (let j = 0; i < s.length && j < t.length; j++) if (s[i] === t[j]) i++;
  return i === s.length;
}`,
      },
    },
  },

  {
    id: 'reverse-words',
    title: 'Reverse Words in a String',
    topicId: 'strings',
    level: 'intermediate',
    patterns: ['split', 'string-builder'],
    statement: 'Given a string `s`, return the words in **reverse order**, separated by a single space. Words are separated by one or more spaces; leading and trailing spaces must be removed.',
    examples: [
      { input: 's = "the sky is blue"', output: '"blue is sky the"' },
      { input: 's = "  hello world  "', output: '"world hello"' },
      { input: 's = "a good   example"', output: '"example good a"' },
    ],
    constraints: ['1 ≤ s.length ≤ 10⁴', 's contains at least one word'],
    understand: { asking: 'Reverse word order and normalise spacing.', input: 'A string with irregular spaces.', output: 'A clean string.' },
    thinking: ['Split into words (handling multiple spaces), then join them backwards.', 'Without split: scan from the end, find each word\'s boundaries, append to a StringBuilder.'],
    hints: ['`trim().split("\\\\s+")` gives clean words.', 'Build the result with a StringBuilder going from the last word to the first.'],
    solutions: [
      {
        id: 'split',
        name: 'Split and join backwards',
        idea: 'Split on runs of spaces, then append words from last to first.',
        code: `public String reverseWords(String s) {
    String[] words = s.trim().split("\\\\s+");
    StringBuilder sb = new StringBuilder();
    for (int i = words.length - 1; i >= 0; i--) {
        sb.append(words[i]);
        if (i > 0) sb.append(' ');
    }
    return sb.toString();
}`,
        steps: ['`trim` removes outer spaces so there is no empty first word.', '`\\\\s+` treats any run of spaces as one separator.'],
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Readable'],
        cons: ['Allocates the words array'],
        when: 'Default in Java.',
      },
      {
        id: 'scan',
        name: 'Scan from the end',
        idea: 'Find each word by walking backwards over the characters.',
        code: `public String reverseWords(String s) {
    StringBuilder sb = new StringBuilder();
    int i = s.length() - 1;
    while (i >= 0) {
        while (i >= 0 && s.charAt(i) == ' ') i--;
        if (i < 0) break;
        int end = i;
        while (i >= 0 && s.charAt(i) != ' ') i--;
        if (sb.length() > 0) sb.append(' ');
        sb.append(s, i + 1, end + 1);
    }
    return sb.toString();
}`,
        steps: ['Skip spaces, mark the word end, walk to the word start, append the word.'],
        time: 'O(n)',
        space: 'O(n) for the output',
        pros: ['No regex, no array of words'],
        cons: ['More index bookkeeping'],
        when: 'When you must avoid split (e.g. in languages without it, or char-array variants).',
      },
    ],
    whyItWorks: 'Both versions identify exactly the maximal runs of non-space characters and emit them in reverse order, joined by one space.',
    mistakes: ['`split(" ")` creates empty strings for repeated spaces.', 'Leaving a trailing space at the end.'],
    edgeCases: ['Leading/trailing spaces', 'Multiple spaces between words', 'A single word'],
    variations: [{ title: 'Reverse each word in place', note: 'Reverse characters within each word instead.' }, { title: 'Rotate Array', note: 'Same "reverse whole, then parts" idea on a char array.', problemId: 'rotate-array' }],
    transfer: { pattern: 'Reverse', same: 'Reverse an order.', changes: 'Units are words, so you must find word boundaries first.' },
    workspace: {
      javaSignature: 'public String reverseWords(String s)',
      js: {
        fn: 'reverseWords',
        params: ['s'],
        tests: [
          { args: ['the sky is blue'], expected: 'blue is sky the' },
          { args: ['  hello world  '], expected: 'world hello' },
          { args: ['a good   example'], expected: 'example good a' },
          { args: ['single'], expected: 'single' },
        ],
        reference: `function reverseWords(s) {
  return s.trim().split(/\\s+/).reverse().join(' ');
}`,
      },
    },
  },

  {
    id: 'longest-common-prefix',
    title: 'Longest Common Prefix',
    topicId: 'strings',
    level: 'intermediate',
    patterns: ['vertical-scan'],
    statement: 'Return the longest string that is a **prefix of every** string in `strs`. Return `""` if there is none.',
    examples: [
      { input: 'strs = ["flower", "flow", "flight"]', output: '"fl"' },
      { input: 'strs = ["dog", "racecar", "car"]', output: '""' },
    ],
    constraints: ['1 ≤ strs.length ≤ 200', '0 ≤ strs[i].length ≤ 200'],
    understand: { asking: 'How many leading characters do all strings share?', input: 'A non-empty list of strings.', output: 'A prefix string.' },
    thinking: ['Horizontal: start with the first string as the candidate prefix and shorten it until every string starts with it.', 'Vertical: compare column by column (index 0 of all strings, then index 1, …) and stop at the first mismatch or the end of any string.'],
    hints: ['The answer can be no longer than the shortest string.', 'Check one character position at a time across all strings.'],
    solutions: [
      {
        id: 'horizontal',
        name: 'Horizontal: shrink a candidate',
        idea: 'Keep shortening the first string until every string starts with it.',
        code: `public String longestCommonPrefix(String[] strs) {
    String prefix = strs[0];
    for (int i = 1; i < strs.length; i++) {
        while (!strs[i].startsWith(prefix)) {
            prefix = prefix.substring(0, prefix.length() - 1);
        }
    }
    return prefix;
}`,
        steps: ['The empty string is a prefix of everything, so the inner loop always terminates.'],
        time: 'O(S), S = total characters',
        space: 'O(1) extra (substrings aside)',
        pros: ['Short'],
        cons: ['Creates many substrings'],
        when: 'Small inputs.',
      },
      {
        id: 'vertical',
        name: 'Vertical scan',
        idea: 'Compare the same index in all strings; stop at the first difference.',
        code: `public String longestCommonPrefix(String[] strs) {
    for (int i = 0; i < strs[0].length(); i++) {
        char c = strs[0].charAt(i);
        for (int k = 1; k < strs.length; k++) {
            if (i == strs[k].length() || strs[k].charAt(i) != c) {
                return strs[0].substring(0, i);
            }
        }
    }
    return strs[0];
}`,
        steps: ['Column i is valid only if every string has an index i with the same character.', 'Stops as soon as the prefix ends, so it never reads past the answer + 1 column.'],
        time: 'O(S) worst case, O(n · answer length) typically',
        space: 'O(1)',
        pros: ['Stops early', 'No intermediate strings'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'The common prefix has length L exactly when columns 0..L−1 agree in all strings and column L does not (or a string ends). The vertical scan finds the first such column.',
    mistakes: ['Not checking `i == strs[k].length()` before `charAt(i)`.', 'Sorting the array and forgetting why comparing only the first and last strings is valid.'],
    edgeCases: ['One string', 'An empty string in the list', 'No common prefix'],
    variations: [{ title: 'Sorted trick', note: 'After sorting, only the first and last strings need comparing.' }, { title: 'Prefix queries', note: 'A Trie answers many prefix questions efficiently (Tries topic).' }],
    transfer: { pattern: 'Scan with early exit', same: 'Walk indexes, stop at the first violation.', changes: 'The "array" is a column across several strings.' },
    workspace: {
      javaSignature: 'public String longestCommonPrefix(String[] strs)',
      js: {
        fn: 'longestCommonPrefix',
        params: ['strs'],
        tests: [
          { args: [['flower', 'flow', 'flight']], expected: 'fl' },
          { args: [['dog', 'racecar', 'car']], expected: '' },
          { args: [['alone']], expected: 'alone' },
          { args: [['ab', '']], expected: '' },
          { args: [['interview', 'internet', 'interval']], expected: 'inter' },
        ],
        reference: `function longestCommonPrefix(strs) {
  for (let i = 0; i < strs[0].length; i++) {
    for (let k = 1; k < strs.length; k++) if (i === strs[k].length || strs[k][i] !== strs[0][i]) return strs[0].slice(0, i);
  }
  return strs[0];
}`,
      },
    },
  },

  {
    id: 'string-compression',
    title: 'String Compression',
    topicId: 'strings',
    level: 'intermediate',
    patterns: ['run-length', 'string-builder'],
    statement: 'Compress runs of the same character as the character followed by the run length, e.g. `"aabcccccaaa"` → `"a2b1c5a3"`. If the compressed string is **not shorter** than the original, return the original.',
    examples: [
      { input: 's = "aabcccccaaa"', output: '"a2b1c5a3"' },
      { input: 's = "abc"', output: '"abc"', explain: '"a1b1c1" is longer.' },
      { input: 's = "aaaaaaaaaaaa"', output: '"a12"' },
    ],
    constraints: ['1 ≤ s.length ≤ 10⁴', 'Letters only'],
    understand: { asking: 'Run-length encode, but only if it helps.', input: 'A string.', output: 'Compressed or original string.' },
    thinking: ['Walk the string, counting how long the current run is.', 'When the next character differs (or the string ends), append the character and its count.', 'Compare lengths at the end.'],
    hints: ['A run ends when the next character is different or you reach the end.', 'Counts can have more than one digit.'],
    solutions: [
      {
        id: 'concat',
        name: 'String concatenation',
        idea: 'Same algorithm, building with +=.',
        code: `public String compress(String s) {
    String out = "";
    int count = 1;
    for (int i = 1; i <= s.length(); i++) {
        if (i < s.length() && s.charAt(i) == s.charAt(i - 1)) {
            count++;
        } else {
            out += s.charAt(i - 1) + "" + count;
            count = 1;
        }
    }
    return out.length() < s.length() ? out : s;
}`,
        steps: ['Each `+=` copies the whole output so far.'],
        time: 'O(n²) in the worst case',
        space: 'O(n)',
        pros: ['Easy to read'],
        cons: ['Quadratic copying'],
        when: 'Avoid; shown to contrast with StringBuilder.',
      },
      {
        id: 'builder',
        name: 'StringBuilder (optimal)',
        idea: 'Append runs to a StringBuilder in one pass.',
        code: `public String compress(String s) {
    StringBuilder sb = new StringBuilder();
    int count = 1;
    for (int i = 1; i <= s.length(); i++) {
        if (i < s.length() && s.charAt(i) == s.charAt(i - 1)) {
            count++;
        } else {
            sb.append(s.charAt(i - 1)).append(count);
            count = 1;
        }
    }
    return sb.length() < s.length() ? sb.toString() : s;
}`,
        steps: ['Looping to `i <= s.length()` lets the final run be flushed by the same else-branch.', '`append(int)` writes all digits, so counts ≥ 10 work.'],
        dryrun: {
          code: `StringBuilder sb = new StringBuilder();
int count = 1;
for (int i = 1; i <= s.length(); i++) {
    if (i < s.length() && s.charAt(i) == s.charAt(i - 1)) {
        count++;
    } else {
        sb.append(s.charAt(i - 1)).append(count);
        count = 1;
    }
}`,
          steps: [
            { line: 2, note: 's = "aabccc". count starts at 1 for s[0].', vars: { count: 1, sb: '""' }, array: { values: ['a', 'a', 'b', 'c', 'c', 'c'] } },
            { line: 5, note: "i = 1: 'a' == 'a' → count = 2.", vars: { i: 1, count: 2, sb: '""' }, array: { values: ['a', 'a', 'b', 'c', 'c', 'c'], highlight: [0, 1] } },
            { line: 7, note: "i = 2: 'b' ≠ 'a' → flush \"a2\", reset count.", vars: { i: 2, count: 1, sb: '"a2"' }, array: { values: ['a', 'a', 'b', 'c', 'c', 'c'], highlight: [2] } },
            { line: 7, note: "i = 3: 'c' ≠ 'b' → flush \"b1\".", vars: { i: 3, count: 1, sb: '"a2b1"' }, array: { values: ['a', 'a', 'b', 'c', 'c', 'c'], highlight: [3] } },
            { line: 5, note: "i = 4, 5: two more 'c' → count = 3.", vars: { i: 5, count: 3, sb: '"a2b1"' }, array: { values: ['a', 'a', 'b', 'c', 'c', 'c'], highlight: [3, 4, 5] } },
            { line: 7, note: 'i = 6 = length: flush "c3". sb = "a2b1c3" (6 chars) is not shorter than 6, so the original is returned.', vars: { i: 6, sb: '"a2b1c3"' }, output: '"aabccc"' },
          ],
        },
        time: 'O(n)',
        space: 'O(n)',
        pros: ['Linear'],
        cons: ['—'],
        when: 'Default.',
      },
    ],
    whyItWorks: 'Each maximal run is detected exactly once, at the index where it ends, and written as character + length.',
    mistakes: ['Forgetting to flush the last run.', 'Appending `count` as a char (`(char) count`).', 'Returning the compressed string even when it is not shorter.'],
    edgeCases: ['Single character', 'All different characters', 'Run length ≥ 10'],
    variations: [{ title: 'Decode a run-length string', note: 'Parse a character, then all following digits.' }],
    transfer: { pattern: 'Run detection', same: 'Compare each element to the previous one.', changes: 'Emit output whenever a run ends.' },
    workspace: {
      javaSignature: 'public String compress(String s)',
      js: {
        fn: 'compress',
        params: ['s'],
        tests: [
          { args: ['aabcccccaaa'], expected: 'a2b1c5a3' },
          { args: ['abc'], expected: 'abc' },
          { args: ['aaaaaaaaaaaa'], expected: 'a12' },
          { args: ['aabccc'], expected: 'aabccc' },
          { args: ['zzzzy'], expected: 'z4y1' },
        ],
        reference: `function compress(s) {
  let out = '', count = 1;
  for (let i = 1; i <= s.length; i++) {
    if (i < s.length && s[i] === s[i - 1]) count++;
    else { out += s[i - 1] + count; count = 1; }
  }
  return out.length < s.length ? out : s;
}`,
      },
    },
  },

  {
    id: 'find-the-difference',
    title: 'Find the Added Letter',
    topicId: 'strings',
    level: 'basic',
    assessmentOnly: true,
    patterns: ['frequency-counting', 'xor'],
    statement: 'String `t` is created by shuffling the lowercase string `s` and adding **one** extra letter at a random position. Return the added letter.',
    examples: [
      { input: 's = "abcd", t = "abcde"', output: "'e'" },
      { input: 's = "", t = "y"', output: "'y'" },
      { input: 's = "aab", t = "abab"', output: "'b'" },
    ],
    constraints: ['0 ≤ s.length ≤ 1000', 't.length = s.length + 1', 'Lowercase letters'],
    understand: { asking: 'Which letter has one more occurrence in t than in s?', input: 'Two strings.', output: 'A char.' },
    thinking: ['Count letters of s, spend them with t: the letter that goes negative is the extra one.', 'Alternatively, sum of codes of t minus sum of codes of s is the code of the extra letter.', 'Or XOR every character: pairs cancel, the extra one remains.'],
    hints: ['Compare letter counts.'],
    solutions: [
      {
        id: 'count',
        name: 'int[26] counting',
        idea: 'Spend letters of t against counts from s.',
        code: `public char findTheDifference(String s, String t) {
    int[] count = new int[26];
    for (char c : s.toCharArray()) count[c - 'a']++;
    for (char c : t.toCharArray()) {
        if (--count[c - 'a'] < 0) return c;
    }
    return ' ';
}`,
        steps: ['The first letter whose count drops below 0 is extra.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Obvious correctness'],
        cons: ['—'],
        when: 'Default.',
      },
      {
        id: 'sum',
        name: 'Difference of character sums',
        idea: 'sum(t) − sum(s) is the extra character code.',
        code: `public char findTheDifference(String s, String t) {
    int diff = 0;
    for (char c : t.toCharArray()) diff += c;
    for (char c : s.toCharArray()) diff -= c;
    return (char) diff;
}`,
        steps: ['Every shared letter cancels in the subtraction.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['Tiny'],
        cons: ['Relies on exactly one added letter'],
        when: 'When the "exactly one extra" guarantee holds.',
      },
      {
        id: 'xor',
        name: 'XOR all characters',
        idea: 'x ^ x = 0, so all paired letters cancel.',
        code: `public char findTheDifference(String s, String t) {
    int x = 0;
    for (char c : s.toCharArray()) x ^= c;
    for (char c : t.toCharArray()) x ^= c;
    return (char) x;
}`,
        steps: ['Each letter of s also appears in t; the pair XORs to 0.', 'Only the extra letter survives.'],
        time: 'O(n)',
        space: 'O(1)',
        pros: ['No overflow concerns'],
        cons: ['Valid only because every other letter appears an even number of times across s and t'],
        when: 'Bit-manipulation alternative; valid here because of the pairing guarantee.',
      },
    ],
    whyItWorks: 'Every letter of s appears in t, so counts (or sums, or XOR pairs) cancel for all of them; the only unmatched contribution is the extra letter.',
    mistakes: ['Assuming the extra letter is at the end.', 'Using indexOf/remove on strings (O(n²)).'],
    edgeCases: ['Empty s', 'The extra letter duplicates an existing one'],
    variations: [{ title: 'Missing number', note: 'Same XOR / sum cancellation idea on numbers 0..n.' }],
    workspace: {
      javaSignature: 'public char findTheDifference(String s, String t)',
      js: {
        fn: 'findTheDifference',
        params: ['s', 't'],
        tests: [
          { args: ['abcd', 'abcde'], expected: 'e' },
          { args: ['', 'y'], expected: 'y' },
          { args: ['aab', 'abab'], expected: 'b' },
          { args: ['xyz', 'zxqy'], expected: 'q' },
        ],
        reference: `function findTheDifference(s, t) {
  let x = 0;
  for (const c of s + t) x ^= c.charCodeAt(0);
  return String.fromCharCode(x);
}`,
      },
    },
  },
];
