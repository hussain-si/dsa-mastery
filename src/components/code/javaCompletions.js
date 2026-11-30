// Java autocompletion for the Monaco editor: keywords, common types, snippets
// (sout, fori, foreach, main, …) and method lists after "." based on the
// declared type of the variable (String, StringBuilder, List, Map, Set,
// Queue/Deque, PriorityQueue, Stack, arrays, Math, Arrays, Collections, …).

const KEYWORDS = `abstract boolean break byte case catch char class continue default do double else extends final finally float for if implements import instanceof int interface long new null private protected public return short static super switch this throw throws true false try var void while`.split(' ');

const TYPES = [
  ['String', 'java.lang', 'Immutable text'],
  ['StringBuilder', 'java.lang', 'Mutable text; use for building strings in loops'],
  ['Integer', 'java.lang', 'Boxed int; parseInt, MAX_VALUE, MIN_VALUE'],
  ['Long', 'java.lang', 'Boxed long'],
  ['Double', 'java.lang', 'Boxed double'],
  ['Character', 'java.lang', 'Boxed char; isDigit, isLetter, toLowerCase'],
  ['Boolean', 'java.lang', 'Boxed boolean'],
  ['Math', 'java.lang', 'max, min, abs, pow, sqrt'],
  ['System', 'java.lang', 'System.out.println'],
  ['Object', 'java.lang', 'Root of all classes'],
  ['Arrays', 'java.util', 'sort, fill, toString, copyOf, asList'],
  ['Collections', 'java.util', 'sort, reverse, max, min'],
  ['List', 'java.util', 'Ordered collection'],
  ['ArrayList', 'java.util', 'Resizable array list'],
  ['LinkedList', 'java.util', 'List and Deque'],
  ['Map', 'java.util', 'Key-value mapping'],
  ['HashMap', 'java.util', 'Hash table map, O(1) average'],
  ['TreeMap', 'java.util', 'Sorted map, O(log n)'],
  ['LinkedHashMap', 'java.util', 'Insertion-ordered map'],
  ['Set', 'java.util', 'Unique elements'],
  ['HashSet', 'java.util', 'Hash set, O(1) average'],
  ['TreeSet', 'java.util', 'Sorted set'],
  ['LinkedHashSet', 'java.util', 'Insertion-ordered set'],
  ['Queue', 'java.util', 'FIFO: offer, poll, peek'],
  ['Deque', 'java.util', 'Double-ended queue / stack'],
  ['ArrayDeque', 'java.util', 'Fast deque; use as stack or queue'],
  ['PriorityQueue', 'java.util', 'Min-heap by default'],
  ['Stack', 'java.util', 'Legacy LIFO stack'],
  ['Iterator', 'java.util', 'hasNext / next / remove'],
  ['Comparator', 'java.util', 'Comparison function'],
  ['Scanner', 'java.util', 'Read input from System.in'],
  ['Objects', 'java.util', 'equals, hash'],
];

// [name, insertText, signature, description]
const M = (name, args, ret, doc) => [name, args === null ? name : `${name}(${args})`, ret, doc];

const STRING = [
  M('length', '', 'int length()', 'Number of characters.'),
  M('charAt', '${1:index}', 'char charAt(int index)', 'Character at index (0-based).'),
  M('substring', '${1:begin}, ${2:end}', 'String substring(int begin, int end)', 'Characters from begin (inclusive) to end (exclusive).'),
  M('indexOf', '${1:str}', 'int indexOf(String/char)', 'First index of the value, or -1.'),
  M('lastIndexOf', '${1:str}', 'int lastIndexOf(String/char)', 'Last index of the value, or -1.'),
  M('contains', '${1:str}', 'boolean contains(CharSequence s)', 'True if s occurs in this string.'),
  M('equals', '${1:other}', 'boolean equals(Object o)', 'Compare text. Never use == for strings.'),
  M('equalsIgnoreCase', '${1:other}', 'boolean equalsIgnoreCase(String s)', 'Compare text ignoring case.'),
  M('compareTo', '${1:other}', 'int compareTo(String s)', 'Dictionary order: <0, 0 or >0.'),
  M('isEmpty', '', 'boolean isEmpty()', 'True if length() == 0.'),
  M('toCharArray', '', 'char[] toCharArray()', 'New char array with the characters.'),
  M('toLowerCase', '', 'String toLowerCase()', 'Lowercase copy.'),
  M('toUpperCase', '', 'String toUpperCase()', 'Uppercase copy.'),
  M('trim', '', 'String trim()', 'Copy without leading/trailing whitespace.'),
  M('split', '"${1:\\\\s+}"', 'String[] split(String regex)', 'Split around matches of the regex.'),
  M('replace', '${1:old}, ${2:new}', 'String replace(old, new)', 'Replace every occurrence.'),
  M('startsWith', '${1:prefix}', 'boolean startsWith(String prefix)', ''),
  M('endsWith', '${1:suffix}', 'boolean endsWith(String suffix)', ''),
  M('repeat', '${1:count}', 'String repeat(int count)', ''),
  M('concat', '${1:str}', 'String concat(String s)', ''),
  M('matches', '"${1:regex}"', 'boolean matches(String regex)', ''),
  M('hashCode', '', 'int hashCode()', ''),
];
const SB = [
  M('append', '${1:value}', 'StringBuilder append(x)', 'Add text at the end. Chainable.'),
  M('insert', '${1:index}, ${2:value}', 'StringBuilder insert(int i, x)', 'Insert text at index.'),
  M('reverse', '', 'StringBuilder reverse()', 'Reverse in place.'),
  M('toString', '', 'String toString()', 'The built string.'),
  M('length', '', 'int length()', ''),
  M('charAt', '${1:index}', 'char charAt(int i)', ''),
  M('setCharAt', '${1:index}, ${2:ch}', 'void setCharAt(int i, char c)', ''),
  M('deleteCharAt', '${1:index}', 'StringBuilder deleteCharAt(int i)', ''),
  M('delete', '${1:start}, ${2:end}', 'StringBuilder delete(int start, int end)', ''),
  M('setLength', '${1:len}', 'void setLength(int len)', 'Truncate (e.g. setLength(0) to clear).'),
  M('indexOf', '${1:str}', 'int indexOf(String s)', ''),
];
const COLLECTION = [
  M('size', '', 'int size()', 'Number of elements.'),
  M('isEmpty', '', 'boolean isEmpty()', ''),
  M('contains', '${1:o}', 'boolean contains(Object o)', ''),
  M('add', '${1:e}', 'boolean add(E e)', ''),
  M('remove', '${1:o}', 'boolean remove(Object o)', ''),
  M('clear', '', 'void clear()', ''),
  M('addAll', '${1:collection}', 'boolean addAll(Collection c)', ''),
  M('iterator', '', 'Iterator<E> iterator()', ''),
  M('forEach', '${1:x} -> ${2}', 'void forEach(Consumer)', ''),
  M('removeIf', '${1:x} -> ${2:condition}', 'boolean removeIf(Predicate)', ''),
];
const LIST = [
  ...COLLECTION,
  M('get', '${1:index}', 'E get(int index)', 'Element at index.'),
  M('set', '${1:index}, ${2:e}', 'E set(int index, E e)', 'Replace element; returns the old one.'),
  M('add', '${1:index}, ${2:e}', 'void add(int index, E e)', 'Insert at index.'),
  M('remove', '${1:index}', 'E remove(int index)', 'Remove by index (use Integer.valueOf(x) to remove a value).'),
  M('indexOf', '${1:o}', 'int indexOf(Object o)', ''),
  M('sort', '${1:null}', 'void sort(Comparator)', 'Sort; null = natural order.'),
  M('subList', '${1:from}, ${2:to}', 'List<E> subList(int from, int to)', ''),
];
const MAP = [
  M('put', '${1:key}, ${2:value}', 'V put(K key, V value)', 'Add or replace; returns the old value or null.'),
  M('get', '${1:key}', 'V get(Object key)', 'Value or null when missing.'),
  M('getOrDefault', '${1:key}, ${2:0}', 'V getOrDefault(Object key, V def)', 'Value, or def when the key is missing.'),
  M('containsKey', '${1:key}', 'boolean containsKey(Object key)', ''),
  M('containsValue', '${1:value}', 'boolean containsValue(Object value)', 'O(n) scan.'),
  M('remove', '${1:key}', 'V remove(Object key)', ''),
  M('size', '', 'int size()', ''),
  M('isEmpty', '', 'boolean isEmpty()', ''),
  M('keySet', '', 'Set<K> keySet()', ''),
  M('values', '', 'Collection<V> values()', ''),
  M('entrySet', '', 'Set<Map.Entry<K,V>> entrySet()', 'Iterate keys and values together.'),
  M('putIfAbsent', '${1:key}, ${2:value}', 'V putIfAbsent(K key, V value)', ''),
  M('merge', '${1:key}, ${2:1}, Integer::sum', 'V merge(K key, V value, BiFunction)', 'Counting shortcut: merge(key, 1, Integer::sum).'),
  M('computeIfAbsent', '${1:key}, ${2:k} -> new ArrayList<>()', 'V computeIfAbsent(K key, Function)', 'Grouping shortcut: create the list when missing.'),
  M('forEach', '(${1:k}, ${2:v}) -> ${3}', 'void forEach(BiConsumer)', ''),
  M('clear', '', 'void clear()', ''),
];
const TREEMAP = [
  ...MAP,
  M('firstKey', '', 'K firstKey()', ''),
  M('lastKey', '', 'K lastKey()', ''),
  M('floorKey', '${1:key}', 'K floorKey(K key)', 'Greatest key ≤ key, or null.'),
  M('ceilingKey', '${1:key}', 'K ceilingKey(K key)', 'Smallest key ≥ key, or null.'),
  M('lowerKey', '${1:key}', 'K lowerKey(K key)', ''),
  M('higherKey', '${1:key}', 'K higherKey(K key)', ''),
  M('pollFirstEntry', '', 'Map.Entry pollFirstEntry()', ''),
];
const SET = [...COLLECTION, M('retainAll', '${1:collection}', 'boolean retainAll(Collection c)', 'Intersection.'), M('removeAll', '${1:collection}', 'boolean removeAll(Collection c)', 'Difference.')];
const TREESET = [
  ...SET,
  M('first', '', 'E first()', ''),
  M('last', '', 'E last()', ''),
  M('floor', '${1:e}', 'E floor(E e)', 'Greatest element ≤ e, or null.'),
  M('ceiling', '${1:e}', 'E ceiling(E e)', 'Smallest element ≥ e, or null.'),
  M('lower', '${1:e}', 'E lower(E e)', ''),
  M('higher', '${1:e}', 'E higher(E e)', ''),
  M('pollFirst', '', 'E pollFirst()', ''),
];
const DEQUE = [
  ...COLLECTION,
  M('offer', '${1:e}', 'boolean offer(E e)', 'Add at the tail (queue).'),
  M('poll', '', 'E poll()', 'Remove the head, or null if empty.'),
  M('peek', '', 'E peek()', 'Head without removing, or null.'),
  M('push', '${1:e}', 'void push(E e)', 'Add at the head (stack).'),
  M('pop', '', 'E pop()', 'Remove the head (stack).'),
  M('offerFirst', '${1:e}', 'boolean offerFirst(E e)', ''),
  M('offerLast', '${1:e}', 'boolean offerLast(E e)', ''),
  M('pollFirst', '', 'E pollFirst()', ''),
  M('pollLast', '', 'E pollLast()', ''),
  M('peekFirst', '', 'E peekFirst()', ''),
  M('peekLast', '', 'E peekLast()', ''),
  M('addFirst', '${1:e}', 'void addFirst(E e)', ''),
  M('addLast', '${1:e}', 'void addLast(E e)', ''),
];
const PQ = [...COLLECTION, M('offer', '${1:e}', 'boolean offer(E e)', 'Insert, O(log n).'), M('poll', '', 'E poll()', 'Remove the smallest (or highest priority), O(log n).'), M('peek', '', 'E peek()', 'Smallest without removing, O(1).')];
const STACK = [...LIST, M('push', '${1:e}', 'E push(E e)', ''), M('pop', '', 'E pop()', ''), M('peek', '', 'E peek()', ''), M('empty', '', 'boolean empty()', '')];
const ITERATOR = [M('hasNext', '', 'boolean hasNext()', ''), M('next', '', 'E next()', ''), M('remove', '', 'void remove()', '')];
const ENTRY = [M('getKey', '', 'K getKey()', ''), M('getValue', '', 'V getValue()', ''), M('setValue', '${1:value}', 'V setValue(V v)', '')];
const SCANNER = [M('nextInt', '', 'int nextInt()', ''), M('nextLong', '', 'long nextLong()', ''), M('nextDouble', '', 'double nextDouble()', ''), M('next', '', 'String next()', 'Next token.'), M('nextLine', '', 'String nextLine()', 'Rest of the line.'), M('hasNext', '', 'boolean hasNext()', ''), M('hasNextInt', '', 'boolean hasNextInt()', '')];
const BOXED = [M('intValue', '', 'int intValue()', ''), M('equals', '${1:o}', 'boolean equals(Object o)', 'Compare values (== compares references).'), M('compareTo', '${1:o}', 'int compareTo(T o)', ''), M('toString', '', 'String toString()', '')];
const ARRAY = [M('length', null, 'int length', 'Number of elements (a field, no parentheses).'), M('clone', '', 'T[] clone()', 'Shallow copy.')];

const STATIC = {
  Math: [
    M('max', '${1:a}, ${2:b}', 'max(a, b)', ''),
    M('min', '${1:a}, ${2:b}', 'min(a, b)', ''),
    M('abs', '${1:x}', 'abs(x)', ''),
    M('pow', '${1:base}, ${2:exp}', 'double pow(double, double)', ''),
    M('sqrt', '${1:x}', 'double sqrt(double)', ''),
    M('floor', '${1:x}', 'double floor(double)', ''),
    M('ceil', '${1:x}', 'double ceil(double)', ''),
    M('round', '${1:x}', 'long round(double)', ''),
    M('floorMod', '${1:a}, ${2:b}', 'int floorMod(int, int)', 'Always non-negative for positive b.'),
    M('log', '${1:x}', 'double log(double)', ''),
    M('random', '', 'double random()', ''),
  ],
  Integer: [
    M('MAX_VALUE', null, 'int MAX_VALUE = 2147483647', ''),
    M('MIN_VALUE', null, 'int MIN_VALUE = -2147483648', ''),
    M('parseInt', '${1:s}', 'int parseInt(String s)', ''),
    M('valueOf', '${1:x}', 'Integer valueOf(int/String)', ''),
    M('toString', '${1:x}', 'String toString(int)', ''),
    M('toBinaryString', '${1:x}', 'String toBinaryString(int)', ''),
    M('bitCount', '${1:x}', 'int bitCount(int)', 'Number of 1-bits.'),
    M('compare', '${1:a}, ${2:b}', 'int compare(int, int)', ''),
    M('max', '${1:a}, ${2:b}', 'int max(int, int)', ''),
    M('sum', '${1:a}, ${2:b}', 'int sum(int, int)', ''),
  ],
  Long: [M('MAX_VALUE', null, 'long MAX_VALUE', ''), M('MIN_VALUE', null, 'long MIN_VALUE', ''), M('parseLong', '${1:s}', 'long parseLong(String)', ''), M('compare', '${1:a}, ${2:b}', 'int compare(long, long)', '')],
  Double: [M('compare', '${1:a}, ${2:b}', 'int compare(double, double)', ''), M('parseDouble', '${1:s}', 'double parseDouble(String)', ''), M('MAX_VALUE', null, 'double MAX_VALUE', '')],
  Character: [
    M('isDigit', '${1:c}', 'boolean isDigit(char)', ''),
    M('isLetter', '${1:c}', 'boolean isLetter(char)', ''),
    M('isLetterOrDigit', '${1:c}', 'boolean isLetterOrDigit(char)', ''),
    M('isUpperCase', '${1:c}', 'boolean isUpperCase(char)', ''),
    M('isLowerCase', '${1:c}', 'boolean isLowerCase(char)', ''),
    M('isWhitespace', '${1:c}', 'boolean isWhitespace(char)', ''),
    M('toLowerCase', '${1:c}', 'char toLowerCase(char)', ''),
    M('toUpperCase', '${1:c}', 'char toUpperCase(char)', ''),
    M('getNumericValue', '${1:c}', 'int getNumericValue(char)', ''),
  ],
  Arrays: [
    M('sort', '${1:arr}', 'void sort(arr)', 'Ascending; O(n log n).'),
    M('fill', '${1:arr}, ${2:value}', 'void fill(arr, value)', ''),
    M('toString', '${1:arr}', 'String toString(arr)', 'Readable "[1, 2, 3]".'),
    M('copyOf', '${1:arr}, ${2:newLength}', 'T[] copyOf(arr, n)', ''),
    M('copyOfRange', '${1:arr}, ${2:from}, ${3:to}', 'T[] copyOfRange(arr, from, to)', ''),
    M('asList', '${1:values}', 'List<T> asList(T...)', ''),
    M('equals', '${1:a}, ${2:b}', 'boolean equals(a, b)', ''),
    M('binarySearch', '${1:arr}, ${2:key}', 'int binarySearch(arr, key)', ''),
    M('deepToString', '${1:grid}', 'String deepToString(T[][])', ''),
  ],
  Collections: [
    M('sort', '${1:list}', 'void sort(List)', ''),
    M('reverse', '${1:list}', 'void reverse(List)', ''),
    M('max', '${1:collection}', 'T max(Collection)', ''),
    M('min', '${1:collection}', 'T min(Collection)', ''),
    M('swap', '${1:list}, ${2:i}, ${3:j}', 'void swap(List, int, int)', ''),
    M('reverseOrder', '', 'Comparator reverseOrder()', 'e.g. new PriorityQueue<>(Collections.reverseOrder())'),
    M('frequency', '${1:collection}, ${2:o}', 'int frequency(Collection, Object)', ''),
  ],
  String: [M('valueOf', '${1:x}', 'String valueOf(x)', ''), M('join', '"${1:, }", ${2:items}', 'String join(sep, items)', ''), M('format', '"${1:%d}", ${2:args}', 'String format(fmt, args...)', '')],
  System: [M('out', null, 'PrintStream out', ''), M('in', null, 'InputStream in', ''), M('arraycopy', '${1:src}, ${2:srcPos}, ${3:dst}, ${4:dstPos}, ${5:len}', 'void arraycopy(...)', ''), M('currentTimeMillis', '', 'long currentTimeMillis()', '')],
  'System.out': [M('println', '${1}', 'void println(x)', 'Print and end the line.'), M('print', '${1}', 'void print(x)', ''), M('printf', '"${1:%d%n}", ${2}', 'printf(format, args...)', '')],
  List: [M('of', '${1}', 'List<E> of(E...)', 'Immutable list.')],
  Set: [M('of', '${1}', 'Set<E> of(E...)', 'Immutable set.')],
  Map: [M('of', '${1:k}, ${2:v}', 'Map<K,V> of(k, v, ...)', 'Immutable map.'), M('entry', '${1:k}, ${2:v}', 'Map.Entry entry(k, v)', '')],
  Comparator: [M('comparingInt', '${1:x} -> ${2:x[0]}', 'Comparator comparingInt(ToIntFunction)', ''), M('reverseOrder', '', 'Comparator reverseOrder()', ''), M('naturalOrder', '', 'Comparator naturalOrder()', '')],
  Objects: [M('equals', '${1:a}, ${2:b}', 'boolean equals(a, b)', 'Null-safe equals.'), M('hash', '${1:fields}', 'int hash(Object...)', '')],
};

const SNIPPETS = [
  ['sout', 'System.out.println(${1});', 'System.out.println(…)'],
  ['souf', 'System.out.printf("${1:%d}%n", ${2});', 'System.out.printf(…)'],
  ['main', 'public static void main(String[] args) {\n\t${0}\n}', 'main method'],
  ['fori', 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t${0}\n}', 'indexed for loop'],
  ['forr', 'for (int ${1:i} = ${2:n} - 1; ${1:i} >= 0; ${1:i}--) {\n\t${0}\n}', 'reverse for loop'],
  ['foreach', 'for (${1:int} ${2:x} : ${3:arr}) {\n\t${0}\n}', 'for-each loop'],
  ['while', 'while (${1:condition}) {\n\t${0}\n}', 'while loop'],
  ['if', 'if (${1:condition}) {\n\t${0}\n}', 'if statement'],
  ['ifelse', 'if (${1:condition}) {\n\t${2}\n} else {\n\t${0}\n}', 'if / else'],
  ['twopointers', 'int ${1:left} = 0, ${2:right} = ${3:nums}.length - 1;\nwhile (${1:left} < ${2:right}) {\n\t${0}\n}', 'two-pointer loop'],
  ['binarysearch', 'int lo = 0, hi = ${1:nums}.length - 1;\nwhile (lo <= hi) {\n\tint mid = lo + (hi - lo) / 2;\n\tif (${1:nums}[mid] == ${2:target}) return mid;\n\tif (${1:nums}[mid] < ${2:target}) lo = mid + 1;\n\telse hi = mid - 1;\n}', 'binary search template'],
  ['map', 'Map<${1:Integer}, ${2:Integer}> ${3:map} = new HashMap<>();', 'new HashMap'],
  ['freq', 'Map<${1:Character}, Integer> ${2:freq} = new HashMap<>();\nfor (${1:char} ${3:c} : ${4:s.toCharArray()}) {\n\t${2:freq}.put(${3:c}, ${2:freq}.getOrDefault(${3:c}, 0) + 1);\n}', 'frequency count'],
  ['list', 'List<${1:Integer}> ${2:list} = new ArrayList<>();', 'new ArrayList'],
  ['set', 'Set<${1:Integer}> ${2:seen} = new HashSet<>();', 'new HashSet'],
  ['pq', 'PriorityQueue<${1:Integer}> ${2:pq} = new PriorityQueue<>();', 'new PriorityQueue (min-heap)'],
  ['deque', 'Deque<${1:Integer}> ${2:stack} = new ArrayDeque<>();', 'new ArrayDeque'],
  ['sb', 'StringBuilder ${1:sb} = new StringBuilder();', 'new StringBuilder'],
  ['arr', 'int[] ${1:arr} = new int[${2:n}];', 'new int array'],
  ['try', 'try {\n\t${1}\n} catch (${2:Exception} e) {\n\t${0}\n}', 'try / catch'],
  ['scanner', 'Scanner ${1:sc} = new Scanner(System.in);', 'Scanner for input'],
];

const FAMILY_MEMBERS = {
  String: STRING,
  StringBuilder: SB,
  StringBuffer: SB,
  List: LIST,
  ArrayList: LIST,
  LinkedList: [...LIST, ...DEQUE],
  Collection: COLLECTION,
  Map: MAP,
  HashMap: MAP,
  LinkedHashMap: MAP,
  TreeMap: TREEMAP,
  Set: SET,
  HashSet: SET,
  LinkedHashSet: SET,
  TreeSet: TREESET,
  Queue: DEQUE,
  Deque: DEQUE,
  ArrayDeque: DEQUE,
  PriorityQueue: PQ,
  Stack: STACK,
  Iterator: ITERATOR,
  Entry: ENTRY,
  'Map.Entry': ENTRY,
  Scanner: SCANNER,
  Integer: BOXED,
  Long: BOXED,
  Double: BOXED,
  Character: BOXED,
};

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Find the declared type of `name` in the text before the cursor.
function declaredType(text, name) {
  const re = new RegExp(
    `(?:^|[\\s(,;{])((?:[A-Z][\\w.]*|int|long|double|char|boolean|byte|short|float|var)(?:\\s*<[^;=(){}]*>)?(?:\\s*\\[\\s*\\])*)\\s+${escapeRe(name)}\\s*(?=[=;,):])`,
    'g',
  );
  let m;
  let last = null;
  while ((m = re.exec(text)) !== null) last = m[1];
  if (!last) return null;
  if (/\[\s*\]\s*$/.test(last)) return { array: true };
  let base = last.replace(/<.*$/, '').trim();
  if (base === 'var') {
    const vm = new RegExp(`var\\s+${escapeRe(name)}\\s*=\\s*new\\s+([A-Z]\\w*)`).exec(text);
    base = vm ? vm[1] : null;
  }
  return base ? { base } : null;
}

let registered = false;

export function registerJavaCompletions(monaco) {
  if (registered) return;
  registered = true;
  const K = monaco.languages.CompletionItemKind;
  const SNIP = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;

  const memberItems = (list, range, kind = K.Method) =>
    list.map(([name, insert, sig, doc], i) => ({
      label: { label: name, description: sig },
      kind: insert === name ? K.Field : kind,
      insertText: insert,
      insertTextRules: SNIP,
      detail: sig,
      documentation: doc || undefined,
      range,
      sortText: String(i).padStart(3, '0'),
    }));

  monaco.languages.registerCompletionItemProvider('java', {
    triggerCharacters: ['.'],
    provideCompletionItems(model, position) {
      const word = model.getWordUntilPosition(position);
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
      const lineBefore = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
      const member = /([A-Za-z_][\w]*(?:\.[A-Za-z_]\w*)?)\s*\.\s*$/.exec(lineBefore);
      if (member) {
        const recv = member[1];
        if (STATIC[recv]) return { suggestions: memberItems(STATIC[recv], range) };
        const textBefore = model.getValueInRange({ startLineNumber: 1, startColumn: 1, endLineNumber: position.lineNumber, endColumn: position.column });
        const simple = recv.split('.').pop();
        const t = declaredType(textBefore, simple);
        if (t?.array) return { suggestions: memberItems(ARRAY, range) };
        if (t && FAMILY_MEMBERS[t.base]) return { suggestions: memberItems(FAMILY_MEMBERS[t.base], range) };
        if (t && STATIC[t.base]) return { suggestions: memberItems(STATIC[t.base], range) };
        return { suggestions: [] };
      }
      const suggestions = [
        ...SNIPPETS.map(([label, body, detail], i) => ({
          label,
          kind: K.Snippet,
          insertText: body,
          insertTextRules: SNIP,
          detail,
          documentation: { value: '```java\n' + body.replace(/\$\{\d+:?([^}]*)\}/g, '$1').replace(/\$\d/g, '') + '\n```' },
          range,
          sortText: `0${String(i).padStart(2, '0')}`,
        })),
        ...KEYWORDS.map((k) => ({ label: k, kind: K.Keyword, insertText: k, range, sortText: `2${k}` })),
        ...TYPES.map(([name, pkg, doc]) => ({ label: { label: name, description: pkg }, kind: K.Class, insertText: name, detail: `${pkg}.${name}`, documentation: doc, range, sortText: `1${name}` })),
      ];
      return { suggestions };
    },
  });
}
