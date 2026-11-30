// Short overviews for roadmap topics that do not have a full module yet:
// a simple definition, the key points, and one runnable Java example.
//
// `example.run` works like lesson snippets: 'main' means the code is the body
// of main(); 'class' means it is the members of a class (methods + main).
// `npm run validate` and `npm run validate:java` run every example and require
// the printed output to equal `example.output`.
//
// `table` is optional: { head: [...], rows: [[...], ...] }.

const COST = ['Operation', 'Time'];

export const OVERVIEWS = {
  // ───────────────────────── Stage 1 ─────────────────────────
  variables: {
    definition:
      'A variable is a named place in memory that holds a value. In Java every variable has a type, and it can only hold values of that type.',
    points: [
      'Declare with a type and a name, then assign with `=`. Usually both happen on one line: `int count = 0;`.',
      'A variable can be updated as often as you like: `count = count + 5;` or `count++`.',
      'Scope: a variable exists only inside the `{ }` block where it is declared. A loop variable `i` is gone after the loop ends.',
      '`final` makes a variable unchangeable after its first assignment. It is useful for constants such as `final int MOD = 1_000_000_007;`.',
      'Local variables have no default value. Java refuses to compile code that reads one before it is assigned.',
    ],
    example: {
      title: 'Declare, update and scope',
      run: 'main',
      code: `int count = 0;              // declare and assign
count = count + 5;          // update
count++;                    // add 1
final int LIMIT = 10;       // cannot change later
String label = "apples";
System.out.println(label + ": " + count + " of " + LIMIT);

for (int i = 0; i < 3; i++) {
    int square = i * i;     // exists only inside the loop
    System.out.print(square + " ");
}
System.out.println();`,
      output: `apples: 6 of 10
0 1 4`,
    },
  },

  'data-types': {
    definition:
      'A data type tells Java what kind of value a variable holds and how much memory it uses. Primitive types (`int`, `long`, `double`, `char`, `boolean`) hold the value itself; wrapper types (`Integer`, `Long`, `Character`, …) are objects used by collections.',
    points: [
      '`int` is 32-bit, about ±2.1 billion (`Integer.MAX_VALUE` = 2147483647). Going past it silently wraps around: this is **overflow**.',
      '`long` is 64-bit. Use it for sums, products and counts that can exceed 2 billion, and write long literals with `L`: `10_000_000_000L`.',
      '`double` holds decimals but is approximate: `0.1 + 0.2` is not exactly `0.3`.',
      '`char` is one character in single quotes, `\'a\'`. It is stored as a number, so `\'a\' + 1` is `98`.',
      'Collections need wrapper types (`List<Integer>`, not `List<int>`). Java converts automatically (autoboxing), but compare wrappers with `.equals`, not `==`.',
    ],
    table: {
      head: ['Type', 'Size', 'Range / use'],
      rows: [
        ['int', '32 bits', '−2,147,483,648 to 2,147,483,647'],
        ['long', '64 bits', 'about ±9.2 × 10¹⁸; large sums and products'],
        ['double', '64 bits', 'decimals, about 15–16 significant digits'],
        ['char', '16 bits', 'one character; arithmetic works on its code'],
        ['boolean', '—', 'true or false'],
      ],
    },
    example: {
      title: 'Ranges, overflow and char arithmetic',
      run: 'main',
      code: `int big = Integer.MAX_VALUE;
System.out.println(big);
System.out.println(big + 1);          // overflow wraps around
long safe = (long) big + 1;           // widen first, then add
System.out.println(safe);
System.out.println(0.1 + 0.2);        // doubles are approximate
char c = 'a';
System.out.println(c + 1);            // char + int gives an int
System.out.println((char) (c + 1));
boolean done = 5 > 3;
System.out.println(done);`,
      output: `2147483647
-2147483648
2147483648
0.30000000000000004
98
b
true`,
    },
  },

  operators: {
    definition:
      'Operators combine values into new values: arithmetic (`+ - * / %`), comparison (`== != < > <= >=`), logical (`&& || !`) and assignment (`= += -= ++`).',
    points: [
      'Dividing two ints drops the decimal part: `7 / 2` is `3`. Make one side a double to get `3.5`: `7 / 2.0`.',
      '`%` gives the remainder: `7 % 2` is `1`. `n % 2 == 0` tests for even numbers and `x % 10` is the last digit.',
      '`&&` and `||` short-circuit: in `i < n && arr[i] > 0` the right side is skipped when `i < n` is false, which prevents index errors.',
      '`x += 5` means `x = x + 5`. `i++` adds 1 after the value is used; `++i` adds 1 before.',
      '`*`, `/` and `%` run before `+` and `-`. Use parentheses when in doubt: `(a + b) / 2`.',
    ],
    example: {
      title: 'Integer division, remainder, short-circuit',
      run: 'main',
      code: `System.out.println(7 / 2);
System.out.println(7 / 2.0);
System.out.println(7 % 2);
System.out.println(1234 % 10);       // last digit
System.out.println(1234 / 10);       // drop the last digit

int[] arr = {4, 9};
int i = 5;
System.out.println(i < arr.length && arr[i] > 0);   // right side never runs

int x = 10;
x += 5;
x *= 2;
System.out.println(x);
System.out.println(2 + 3 * 4);`,
      output: `3
3.5
1
4
123
false
30
14`,
    },
  },

  conditionals: {
    definition:
      'Conditional statements choose which code runs, based on a condition: `if`, `else if` and `else`, and `switch` to compare one value against several cases.',
    points: [
      'An `if` block runs only when its condition is `true`. Chain `else if` for more cases; the first true branch wins and the rest are skipped.',
      'Order matters: test the most specific condition first (divisible by 15 before divisible by 3).',
      'Guard clauses handle edge cases first and return early, for example `if (arr.length == 0) return -1;`, so the main logic stays simple.',
      '`switch` compares one value against constants. The arrow form `case 6, 7 -> …` never falls through to the next case.',
      'Compare strings with `.equals`, not `==`.',
    ],
    example: {
      title: 'if / else if chain and switch',
      run: 'class',
      code: `static String fizz(int n) {
    if (n % 15 == 0) return "FizzBuzz";   // most specific first
    else if (n % 3 == 0) return "Fizz";
    else if (n % 5 == 0) return "Buzz";
    else return String.valueOf(n);
}

public static void main(String[] args) {
    for (int n = 1; n <= 15; n++) System.out.print(fizz(n) + " ");
    System.out.println();

    int day = 7;
    switch (day) {
        case 6, 7 -> System.out.println("weekend");
        default -> System.out.println("weekday");
    }
}`,
      output: `1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz
weekend`,
    },
  },

  loops: {
    definition:
      'A loop repeats a block of code. Use `for` when you know how many times to repeat, `while` to repeat until a condition changes, and for-each to visit every element of an array or collection.',
    points: [
      '`for (int i = 0; i < n; i++)` runs exactly n times with i = 0 … n−1. Writing `<=` by mistake runs one extra time: an **off-by-one** error.',
      '`while (condition)` checks before every pass. Something inside must change the condition, or the loop never ends.',
      'for-each, `for (int x : arr)`, reads every element without an index. Use an index loop when you need the position or want to change the array.',
      '`break` leaves the loop immediately; `continue` skips to the next pass.',
      'A loop inside a loop multiplies the work: two nested loops over n items take about n × n steps.',
    ],
    example: {
      title: 'for, while, for-each, break and continue',
      run: 'main',
      code: `int[] nums = {3, 8, 1, 9, 4};
int sum = 0;
for (int i = 0; i < nums.length; i++) sum += nums[i];
System.out.println("sum = " + sum);

int n = 37, digits = 0;
while (n > 0) {            // repeat until no digits are left
    n /= 10;
    digits++;
}
System.out.println("digits = " + digits);

for (int x : nums) {
    if (x == 1) continue;  // skip 1
    if (x == 9) break;     // stop at 9
    System.out.print(x + " ");
}
System.out.println();`,
      output: `sum = 25
digits = 2
3 8`,
    },
  },

  methods: {
    definition:
      'A method is a named, reusable block of code. It takes inputs (parameters), does some work, and can return one result.',
    points: [
      'The signature gives the return type, name and parameters: `static int max(int a, int b)`. `void` means it returns nothing.',
      '`return` sends a value back and ends the method immediately.',
      'Java passes copies of values. Changing an `int` parameter inside a method does not change the caller\'s variable.',
      'For arrays and objects the copy is a reference to the same object, so changes to its contents are visible to the caller.',
      'Small helper methods such as `isVowel(char c)` keep the main logic readable and easy to test.',
    ],
    example: {
      title: 'Return values and pass-by-value',
      run: 'class',
      code: `static int max(int a, int b) {
    return a > b ? a : b;
}

static void tryToChange(int x, int[] arr) {
    x = 100;        // changes only the local copy
    arr[0] = 100;   // changes the caller's array
}

public static void main(String[] args) {
    System.out.println(max(4, 9));
    int x = 1;
    int[] arr = {1, 2, 3};
    tryToChange(x, arr);
    System.out.println(x);
    System.out.println(Arrays.toString(arr));
}`,
      output: `9
1
[100, 2, 3]`,
    },
  },

  'collections-basics': {
    definition:
      'The Java Collections Framework provides ready-made data structures. The three used most: `List` (ordered, allows duplicates), `Set` (no duplicates) and `Map` (key → value pairs).',
    points: [
      '`List<Integer> list = new ArrayList<>();` keeps insertion order and gives access by index.',
      '`Set<String> set = new HashSet<>();` ignores duplicates and answers "have I seen this?" in O(1) on average.',
      '`Map<String, Integer> map = new HashMap<>();` stores one value per key, for example a count per word.',
      'Collections hold objects, so use wrapper types in the angle brackets: `Integer`, `Long`, `Character`.',
      'Declare with the interface (`List`, `Set`, `Map`) and create with a class (`ArrayList`, `HashSet`, `HashMap`).',
    ],
    example: {
      title: 'List, Set and Map',
      run: 'main',
      code: `List<Integer> list = new ArrayList<>();
list.add(3);
list.add(1);
list.add(3);
System.out.println(list + " size " + list.size());

Set<Integer> set = new HashSet<>(list);    // duplicates removed
System.out.println(set.contains(3) + " " + set.size());

Map<String, Integer> ages = new HashMap<>();
ages.put("ana", 21);
ages.put("raj", 19);
System.out.println(ages.get("raj"));
System.out.println(ages.getOrDefault("tom", 0));`,
      output: `[3, 1, 3] size 3
true 2
19
0`,
    },
  },

  'time-complexity': {
    definition:
      'Time complexity describes how the number of steps an algorithm takes grows as the input size n grows. It is written in Big-O notation, such as O(n) or O(n²), and ignores constant factors.',
    points: [
      'O(1) is constant: the same work for any n, like reading `arr[i]` or `map.get(key)`.',
      'O(log n) halves the problem each step (binary search). O(n) is one pass over the input.',
      'O(n log n) is efficient sorting. O(n²) is a loop inside a loop over the same input.',
      'Count the loops: loops one after another **add** (O(n) + O(n) = O(n)); nested loops **multiply** (O(n) × O(n) = O(n²)).',
      'For n = 100,000, an O(n²) solution does about 10¹⁰ steps, which is too slow. O(n) or O(n log n) is needed.',
    ],
    table: {
      head: ['Big-O', 'Typical code', 'Steps for n = 1,000,000'],
      rows: [
        ['O(1)', 'array index, HashMap get', '1'],
        ['O(log n)', 'binary search', '≈ 20'],
        ['O(n)', 'one loop', '1,000,000'],
        ['O(n log n)', 'Arrays.sort', '≈ 20,000,000'],
        ['O(n²)', 'two nested loops', '10¹² (too slow)'],
      ],
    },
    example: {
      title: 'Counting steps',
      run: 'main',
      code: `int n = 1000;
int single = 0, nested = 0, halving = 0;
for (int i = 0; i < n; i++) single++;                  // O(n)
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) nested++;              // O(n^2)
for (int k = n; k > 1; k /= 2) halving++;              // O(log n)
System.out.println("O(n):     " + single);
System.out.println("O(n^2):   " + nested);
System.out.println("O(log n): " + halving);`,
      output: `O(n):     1000
O(n^2):   1000000
O(log n): 9`,
    },
  },

  'space-complexity': {
    definition:
      'Space complexity is the extra memory an algorithm needs as the input grows, not counting the input itself.',
    points: [
      'O(1) extra space: only a few variables, whatever the input size. These are called **in-place** algorithms.',
      'O(n) extra space: a new array, list, set or map that grows with the input.',
      'Recursion uses stack space: every call that has not returned yet takes memory, so recursion depth n costs O(n).',
      'Memory and time are often traded: spending O(n) memory on a HashSet can turn an O(n²) search into O(n).',
    ],
    example: {
      title: 'Same result, different extra space',
      run: 'class',
      code: `static int[] reversedCopy(int[] a) {          // O(n) extra space
    int[] out = new int[a.length];
    for (int i = 0; i < a.length; i++) out[i] = a[a.length - 1 - i];
    return out;
}

static void reverseInPlace(int[] a) {          // O(1) extra space
    for (int l = 0, r = a.length - 1; l < r; l++, r--) {
        int t = a[l];
        a[l] = a[r];
        a[r] = t;
    }
}

public static void main(String[] args) {
    int[] a = {1, 2, 3, 4};
    System.out.println(Arrays.toString(reversedCopy(a)));
    reverseInPlace(a);
    System.out.println(Arrays.toString(a));
}`,
      output: `[4, 3, 2, 1]
[4, 3, 2, 1]`,
    },
  },

  // ───────────────────────── Stage 2 ─────────────────────────
  arraylist: {
    definition:
      'An `ArrayList` is a resizable array. It keeps elements in order, gives fast access by index, and grows automatically as you add elements.',
    points: [
      '`add(x)` appends to the end, `get(i)` reads, `set(i, x)` replaces and `size()` counts.',
      'Appending is O(1) on average. When the inner array is full, Java copies it into a bigger one, but that happens rarely.',
      'Inserting or removing in the middle is O(n), because every later element has to shift.',
      '`remove(int index)` removes by position, while `remove(Integer.valueOf(x))` removes by value. This is a common trap with `List<Integer>`.',
      'Use it when you do not know the final size in advance, for example when collecting results.',
    ],
    table: {
      head: COST,
      rows: [
        ['add at the end', 'O(1) amortised'],
        ['get / set by index', 'O(1)'],
        ['insert / remove in the middle', 'O(n)'],
        ['contains / indexOf', 'O(n)'],
      ],
    },
    example: {
      title: 'Add, insert, set, remove',
      run: 'main',
      code: `List<Integer> list = new ArrayList<>();
list.add(10);
list.add(20);
list.add(30);
list.add(1, 15);                       // insert at index 1; the rest shift right
System.out.println(list);
list.set(0, 5);
System.out.println(list.get(0) + " " + list.size());
list.remove(2);                        // by index: removes 20
list.remove(Integer.valueOf(30));      // by value
System.out.println(list);
System.out.println(list.contains(15));`,
      output: `[10, 15, 20, 30]
5 4
[5, 15]
true`,
    },
  },

  'linked-list': {
    definition:
      'A linked list stores elements in nodes. Each node holds a value and a reference to the next node, so the elements do not sit side by side in memory.',
    points: [
      'You keep a reference to the first node (the **head**) and follow `next` references to walk the list. The last node\'s `next` is `null`.',
      'Inserting or deleting at a known node is O(1): you change a couple of references and nothing shifts.',
      'Reaching the i-th element is O(n): there is no index, so you walk from the head.',
      'Classic techniques: a dummy head node to simplify edge cases, reversing with three pointers, and fast/slow pointers to find the middle or a cycle.',
      'Java has a `LinkedList` class, but problems usually give you a hand-written node class like the one below.',
    ],
    table: {
      head: COST,
      rows: [
        ['access the i-th element', 'O(n)'],
        ['insert / delete at the head', 'O(1)'],
        ['insert / delete after a known node', 'O(1)'],
        ['search for a value', 'O(n)'],
      ],
    },
    example: {
      title: 'Build, print and reverse',
      run: 'class',
      code: `static class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}

static Node reverse(Node head) {
    Node prev = null, cur = head;
    while (cur != null) {
        Node next = cur.next;   // remember the rest of the list
        cur.next = prev;        // point backwards
        prev = cur;
        cur = next;
    }
    return prev;
}

static void print(Node head) {
    for (Node n = head; n != null; n = n.next) System.out.print(n.val + " -> ");
    System.out.println("null");
}

public static void main(String[] args) {
    Node head = new Node(1);
    head.next = new Node(2);
    head.next.next = new Node(3);
    print(head);
    print(reverse(head));
}`,
      output: `1 -> 2 -> 3 -> null
3 -> 2 -> 1 -> null`,
    },
  },

  stack: {
    definition:
      'A stack is a Last-In, First-Out (LIFO) collection: the last item put on is the first one taken off, like a stack of plates.',
    points: [
      'The main operations are `push` (add to the top), `pop` (remove from the top) and `peek` (look at the top). All are O(1).',
      'In Java use `Deque<Integer> stack = new ArrayDeque<>();`. The older `Stack` class works but is slower.',
      'Use a stack when the most recent unfinished item must be handled first: matching brackets, undo, evaluating expressions, depth-first search.',
      '`pop()` on an empty `ArrayDeque` throws an exception, so check `isEmpty()` first.',
      'A **monotonic stack** stays sorted and finds the next greater or smaller element for every position in O(n).',
    ],
    table: {
      head: COST,
      rows: [
        ['push', 'O(1)'],
        ['pop', 'O(1)'],
        ['peek', 'O(1)'],
        ['search for a value', 'O(n)'],
      ],
    },
    example: {
      title: 'Balanced brackets',
      run: 'class',
      code: `static boolean balanced(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c);                       // remember the opener
        } else {
            if (stack.isEmpty()) return false;   // closer with no opener
            char open = stack.pop();             // most recent opener
            if (c == ')' && open != '(') return false;
            if (c == ']' && open != '[') return false;
            if (c == '}' && open != '{') return false;
        }
    }
    return stack.isEmpty();                      // nothing left unclosed
}

public static void main(String[] args) {
    System.out.println(balanced("{[()]}"));
    System.out.println(balanced("([)]"));
    System.out.println(balanced("(("));
}`,
      output: `true
false
false`,
    },
  },

  queue: {
    definition:
      'A queue is a First-In, First-Out (FIFO) collection: items leave in the same order they arrived, like people waiting in line.',
    points: [
      '`offer(x)` adds at the back, `poll()` removes from the front and `peek()` reads the front. All are O(1).',
      'In Java: `Queue<Integer> q = new ArrayDeque<>();` (or `new LinkedList<>()`).',
      '`poll()` and `peek()` return `null` on an empty queue instead of throwing.',
      'Queues drive breadth-first search: items are processed in the order they were discovered, level by level.',
      'To process one level at a time, read `q.size()` before the inner loop.',
    ],
    table: {
      head: COST,
      rows: [
        ['offer (add at the back)', 'O(1)'],
        ['poll (remove from the front)', 'O(1)'],
        ['peek', 'O(1)'],
      ],
    },
    example: {
      title: 'First in, first out',
      run: 'main',
      code: `Queue<String> q = new ArrayDeque<>();
q.offer("A");
q.offer("B");
q.offer("C");
System.out.println(q.peek());
System.out.println(q.poll() + " " + q.poll());
q.offer("D");
System.out.println(q);
System.out.println(q.size());
q.poll();
q.poll();
System.out.println(q.poll());   // empty queue gives null`,
      output: `A
A B
[C, D]
2
null`,
    },
  },

  deque: {
    definition:
      'A deque (double-ended queue, said "deck") lets you add and remove at both the front and the back in O(1). It can act as a stack, a queue, or both.',
    points: [
      'Front: `offerFirst`, `pollFirst`, `peekFirst`. Back: `offerLast`, `pollLast`, `peekLast`.',
      '`ArrayDeque` is the standard implementation and the recommended class for both stacks and queues in Java.',
      'A **monotonic deque** keeps indices whose values are decreasing, which gives the maximum of every sliding window in O(n).',
      '`ArrayDeque` does not allow `null` elements.',
    ],
    table: {
      head: COST,
      rows: [
        ['add at either end', 'O(1)'],
        ['remove from either end', 'O(1)'],
        ['peek at either end', 'O(1)'],
      ],
    },
    example: {
      title: 'Both ends, and sliding window maximum',
      run: 'main',
      code: `Deque<Integer> d = new ArrayDeque<>();
d.offerLast(2);
d.offerFirst(1);
d.offerLast(3);
System.out.println(d + " first=" + d.peekFirst() + " last=" + d.peekLast());

int[] nums = {1, 3, -1, -3, 5, 3, 6, 7};
int k = 3;
Deque<Integer> dq = new ArrayDeque<>();     // indices; their values decrease
List<Integer> maxes = new ArrayList<>();
for (int i = 0; i < nums.length; i++) {
    if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();          // left the window
    while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast(); // can never be the max
    dq.offerLast(i);
    if (i >= k - 1) maxes.add(nums[dq.peekFirst()]);
}
System.out.println(maxes);`,
      output: `[1, 2, 3] first=1 last=3
[3, 3, 5, 5, 6, 7]`,
    },
  },

  // ───────────────────────── Stage 3 ─────────────────────────
  'frequency-counting': {
    definition:
      'Frequency counting means counting how many times each value appears, then using those counts to answer the question.',
    points: [
      'Count anything with `map.put(x, map.getOrDefault(x, 0) + 1)`.',
      'For lowercase letters, an `int[26]` indexed by `c - \'a\'` is faster and simpler than a map.',
      'Two strings are anagrams exactly when their letter counts are equal.',
      'Typical questions: the most frequent element, the first unique character, whether two collections hold the same items.',
      'Counting is one O(n) pass, and it often replaces sorting or nested loops.',
    ],
    example: {
      title: 'HashMap counts and an int[26] anagram check',
      run: 'main',
      code: `Map<Character, Integer> freq = new HashMap<>();
for (char c : "banana".toCharArray()) freq.put(c, freq.getOrDefault(c, 0) + 1);
System.out.println(freq);

int[] count = new int[26];
for (char c : "listen".toCharArray()) count[c - 'a']++;
for (char c : "silent".toCharArray()) count[c - 'a']--;
boolean anagram = true;
for (int v : count) if (v != 0) anagram = false;
System.out.println("anagram: " + anagram);`,
      output: `{a=3, b=1, n=2}
anagram: true`,
    },
  },

  'sliding-window': {
    definition:
      'The sliding window technique keeps a range `[left, right]` over an array or string and moves it forward, updating the answer as elements enter and leave, instead of recomputing every range from scratch.',
    points: [
      'Fixed-size window: add the element entering on the right and subtract the one leaving on the left. Each step is O(1).',
      'Variable-size window: grow `right` every step and, while the window breaks the rule, shrink it from `left`.',
      'Each element enters and leaves the window at most once, so the scan is O(n) instead of O(n²).',
      'Pair the window with a HashMap or an `int[]` to track the counts of what is inside it.',
      'Clues in a problem: "contiguous subarray" or "substring", together with "longest", "shortest" or "of size k".',
    ],
    example: {
      title: 'Fixed window sum and longest unique substring',
      run: 'class',
      code: `static int maxSumOfK(int[] a, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int right = k; right < a.length; right++) {
        sum += a[right] - a[right - k];      // one enters, one leaves
        best = Math.max(best, sum);
    }
    return best;
}

static int longestUnique(String s) {
    Map<Character, Integer> last = new HashMap<>();   // last index of each char
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;  // jump past the repeat
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}

public static void main(String[] args) {
    System.out.println(maxSumOfK(new int[]{2, 1, 5, 1, 3, 2}, 3));
    System.out.println(longestUnique("abcabcbb"));
}`,
      output: `9
3`,
    },
  },

  'prefix-sum': {
    definition:
      'A prefix sum array stores running totals: `prefix[i]` is the sum of the first i elements. After one O(n) pass, the sum of any range takes O(1).',
    points: [
      'Build it with one extra slot: `prefix[0] = 0` and `prefix[i + 1] = prefix[i] + a[i]`.',
      'The sum of `a[l..r]` (inclusive) is `prefix[r + 1] - prefix[l]`.',
      'It pays off with many range queries: q queries cost O(n + q) instead of O(n·q).',
      'Prefix sum + HashMap counts subarrays with a given sum: for each running sum, look up how many earlier sums equal `sum - k`.',
      'Use `long` for the prefix array if the totals can exceed the `int` range.',
    ],
    example: {
      title: 'Range sums and subarrays that sum to k',
      run: 'main',
      code: `int[] a = {3, 1, 4, 1, 5, 9};
int[] prefix = new int[a.length + 1];
for (int i = 0; i < a.length; i++) prefix[i + 1] = prefix[i] + a[i];
System.out.println(Arrays.toString(prefix));
System.out.println(prefix[4] - prefix[1]);   // a[1..3] = 1 + 4 + 1

int[] b = {1, 2, 3, -2, 2};
int k = 3, sum = 0, count = 0;
Map<Integer, Integer> seen = new HashMap<>();   // running sum -> how many times
seen.put(0, 1);
for (int x : b) {
    sum += x;
    count += seen.getOrDefault(sum - k, 0);
    seen.put(sum, seen.getOrDefault(sum, 0) + 1);
}
System.out.println(count + " subarrays sum to " + k);`,
      output: `[0, 3, 4, 8, 9, 14, 23]
6
4 subarrays sum to 3`,
    },
  },

  sorting: {
    definition:
      'Sorting arranges elements in order. In Java you rarely write a sort yourself: `Arrays.sort` and `Collections.sort` run in O(n log n). The real skill is noticing when sorting first makes a problem easy.',
    points: [
      '`Arrays.sort(int[])` sorts numbers ascending; `Collections.sort(list)` or `list.sort(...)` sorts a List.',
      'A comparator defines a custom order: `(a, b) -> Integer.compare(a.length(), b.length())`.',
      'Comparators work on objects only. To sort an `int[]` descending, sort it ascending and read it backwards, or use an `Integer[]`.',
      'After sorting, duplicates sit next to each other, two pointers can work from both ends, and binary search becomes possible.',
      'Avoid `a - b` in comparators when values can be huge, because it can overflow. `Integer.compare(a, b)` is always safe.',
    ],
    example: {
      title: 'Sorting numbers, strings and pairs',
      run: 'main',
      code: `int[] nums = {5, 2, 9, 1, 5};
Arrays.sort(nums);
System.out.println(Arrays.toString(nums));

List<String> words = new ArrayList<>(List.of("pear", "fig", "banana", "kiwi"));
words.sort((a, b) -> a.length() != b.length()
        ? Integer.compare(a.length(), b.length())   // shorter first
        : a.compareTo(b));                          // then alphabetical
System.out.println(words);

int[][] pairs = {{3, 1}, {1, 2}, {2, 0}};
Arrays.sort(pairs, (p, q) -> Integer.compare(p[1], q[1]));   // by second value
System.out.println(Arrays.deepToString(pairs));`,
      output: `[1, 2, 5, 5, 9]
[fig, kiwi, pear, banana]
[[2, 0], [3, 1], [1, 2]]`,
    },
  },

  recursion: {
    definition:
      'Recursion is when a method calls itself to solve a smaller version of the same problem, until the problem is small enough to answer directly.',
    points: [
      'Every recursive method needs a **base case** that returns without recursing. Without one the calls never stop, and Java throws `StackOverflowError`.',
      'Each call must move toward the base case, for example with `n - 1` or a shorter string.',
      'Trust the smaller call: assume `factorial(n - 1)` is correct and build the answer for n from it.',
      'Calls wait on the call stack until the calls they made return, so recursion depth n uses O(n) memory.',
      'Some recursions repeat the same work (naive Fibonacci is O(2ⁿ)). Caching the results fixes that, and that is where dynamic programming starts.',
    ],
    example: {
      title: 'Base case and smaller problem',
      run: 'class',
      code: `static int factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // smaller problem
}

static int sumDigits(int n) {
    if (n < 10) return n;
    return n % 10 + sumDigits(n / 10);
}

static void countdown(int n) {
    if (n == 0) {
        System.out.println("go!");
        return;
    }
    System.out.print(n + " ");
    countdown(n - 1);
}

public static void main(String[] args) {
    System.out.println(factorial(5));
    System.out.println(sumDigits(4096));
    countdown(3);
}`,
      output: `120
19
3 2 1 go!`,
    },
  },

  backtracking: {
    definition:
      'Backtracking builds a solution one choice at a time. After exploring a choice it undoes it and tries the next one, so it systematically visits every candidate.',
    points: [
      'Template: **choose → explore (recurse) → un-choose**. The undo step restores the state before the next option is tried.',
      'Use it to generate all subsets, permutations or combinations, or to search for a valid arrangement.',
      'Add a copy of the current path to the results (`new ArrayList<>(path)`), not the path itself, which keeps changing.',
      'Pruning skips choices that cannot lead to a valid answer and can cut the work dramatically.',
      'Expect exponential time: 2ⁿ subsets and n! permutations. Backtracking suits small inputs (n up to about 20).',
    ],
    example: {
      title: 'All subsets of [1, 2, 3]',
      run: 'class',
      code: `static void subsets(int[] nums, int start, List<Integer> path, List<List<Integer>> out) {
    out.add(new ArrayList<>(path));            // record a copy of the current subset
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);                     // choose
        subsets(nums, i + 1, path, out);       // explore
        path.remove(path.size() - 1);          // un-choose
    }
}

public static void main(String[] args) {
    List<List<Integer>> out = new ArrayList<>();
    subsets(new int[]{1, 2, 3}, 0, new ArrayList<>(), out);
    System.out.println(out);
    System.out.println(out.size() + " subsets");
}`,
      output: `[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
8 subsets`,
    },
  },

  // ───────────────────────── Stage 4 ─────────────────────────
  trees: {
    definition:
      'A tree is a hierarchy of nodes. Each node holds a value and links to its children; the top node is the **root** and nodes without children are **leaves**. In a binary tree each node has at most two children, left and right.',
    points: [
      'Most tree code is recursive: solve the left subtree, solve the right subtree, and combine the results at the node.',
      'Depth-first orders: pre-order (node, left, right), in-order (left, node, right) and post-order (left, right, node).',
      'Breadth-first (level-order) traversal visits the tree level by level using a queue.',
      'Height = 1 + max(height(left), height(right)), and an empty tree has height 0.',
      'Visiting every node is O(n). Recursion uses O(h) stack space, where h is the height of the tree.',
    ],
    example: {
      title: 'Pre-order, height and level order',
      run: 'class',
      code: `static class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}

static void preorder(TreeNode n) {
    if (n == null) return;
    System.out.print(n.val + " ");
    preorder(n.left);
    preorder(n.right);
}

static int height(TreeNode n) {
    if (n == null) return 0;
    return 1 + Math.max(height(n.left), height(n.right));
}

static void levelOrder(TreeNode root) {
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();                 // nodes on this level
        for (int i = 0; i < size; i++) {
            TreeNode n = q.poll();
            System.out.print(n.val + " ");
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        System.out.println("| end of level");
    }
}

public static void main(String[] args) {
    // 1 has children 2 and 3; 2 has children 4 and 5
    TreeNode root = new TreeNode(1);
    root.left = new TreeNode(2);
    root.right = new TreeNode(3);
    root.left.left = new TreeNode(4);
    root.left.right = new TreeNode(5);
    preorder(root);
    System.out.println();
    System.out.println("height " + height(root));
    levelOrder(root);
}`,
      output: `1 2 4 5 3
height 3
1 | end of level
2 3 | end of level
4 5 | end of level`,
    },
  },

  bst: {
    definition:
      'A binary search tree (BST) is a binary tree where, for every node, all values in its left subtree are smaller and all values in its right subtree are larger.',
    points: [
      'A search compares with the current node and goes left or right. In a balanced tree that discards half the remaining nodes each step, like binary search.',
      'Search, insert and delete cost O(h): O(log n) when the tree is balanced, but O(n) when it degenerates into a chain (for example, after inserting sorted values).',
      'An in-order traversal of a BST visits the values in sorted order.',
      'To validate a BST, pass the allowed range (min, max) down the tree. Checking only each node\'s direct children is not enough.',
      'Java\'s `TreeMap` and `TreeSet` are balanced BSTs, with sorted keys plus `floor`, `ceiling`, `first` and `last`.',
    ],
    table: {
      head: ['Operation', 'Balanced', 'Worst case (chain)'],
      rows: [
        ['search', 'O(log n)', 'O(n)'],
        ['insert', 'O(log n)', 'O(n)'],
        ['delete', 'O(log n)', 'O(n)'],
        ['in-order traversal', 'O(n)', 'O(n)'],
      ],
    },
    example: {
      title: 'Insert, search, in-order, TreeSet',
      run: 'class',
      code: `static class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

static Node insert(Node root, int val) {
    if (root == null) return new Node(val);
    if (val < root.val) root.left = insert(root.left, val);
    else root.right = insert(root.right, val);
    return root;
}

static boolean contains(Node root, int val) {
    while (root != null) {
        if (val == root.val) return true;
        root = val < root.val ? root.left : root.right;   // discard one side
    }
    return false;
}

static void inorder(Node n) {
    if (n == null) return;
    inorder(n.left);
    System.out.print(n.val + " ");
    inorder(n.right);
}

public static void main(String[] args) {
    Node root = null;
    for (int v : new int[]{8, 3, 10, 1, 6, 14}) root = insert(root, v);
    inorder(root);                                        // sorted order
    System.out.println();
    System.out.println(contains(root, 6) + " " + contains(root, 7));

    TreeSet<Integer> set = new TreeSet<>(List.of(8, 3, 10, 1, 6, 14));
    System.out.println(set.floor(7) + " " + set.ceiling(7));   // nearest below / above
}`,
      output: `1 3 6 8 10 14
true false
6 8`,
    },
  },

  heaps: {
    definition:
      'A heap is a complete binary tree in which every parent is smaller than its children (a min-heap) or larger (a max-heap), so the smallest or largest element is always at the root.',
    points: [
      'A heap is stored in an array: the children of index i are at 2i + 1 and 2i + 2, and its parent is at (i − 1) / 2.',
      'Insert: put the value at the end, then **sift it up** while it is smaller than its parent. O(log n).',
      'Remove the top: move the last value to the root, then **sift it down** below its smaller child. O(log n).',
      'Reading the top is O(1). Building a heap from n values with heapify is O(n).',
      'A heap is only partly sorted: siblings have no order, so the array is not sorted.',
    ],
    table: {
      head: COST,
      rows: [
        ['peek at the top', 'O(1)'],
        ['insert', 'O(log n)'],
        ['remove the top', 'O(log n)'],
        ['build from n values', 'O(n)'],
        ['search for a value', 'O(n)'],
      ],
    },
    example: {
      title: 'A min-heap in an array',
      run: 'class',
      code: `static int[] heap = new int[16];
static int size = 0;

static void push(int x) {
    int i = size++;
    heap[i] = x;
    while (i > 0 && heap[(i - 1) / 2] > heap[i]) {       // sift up
        int p = (i - 1) / 2;
        int t = heap[p];
        heap[p] = heap[i];
        heap[i] = t;
        i = p;
    }
}

static int pop() {
    int top = heap[0];
    heap[0] = heap[--size];
    int i = 0;
    while (true) {                                       // sift down
        int l = 2 * i + 1, r = l + 1, smallest = i;
        if (l < size && heap[l] < heap[smallest]) smallest = l;
        if (r < size && heap[r] < heap[smallest]) smallest = r;
        if (smallest == i) break;
        int t = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = t;
        i = smallest;
    }
    return top;
}

public static void main(String[] args) {
    for (int x : new int[]{5, 3, 8, 1, 9, 2}) push(x);
    System.out.println(Arrays.toString(Arrays.copyOf(heap, size)));
    StringBuilder sb = new StringBuilder();
    while (size > 0) sb.append(pop()).append(' ');
    System.out.println(sb.toString().trim());
}`,
      output: `[1, 3, 2, 5, 9, 8]
1 2 3 5 8 9`,
    },
  },

  'priority-queue': {
    definition:
      'A priority queue always hands you the highest-priority element next, not the oldest one. Java\'s `PriorityQueue` is a binary heap, and by default the smallest element comes out first.',
    points: [
      '`offer(x)` adds in O(log n), `poll()` removes the top in O(log n), and `peek()` reads it in O(1).',
      'Max-heap: `new PriorityQueue<>(Collections.reverseOrder())`.',
      'Custom priority with a comparator, for example arrays ordered by their first value: `new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]))`.',
      'Top-k largest: keep a min-heap of size k and remove the smallest whenever it grows past k. That costs O(n log k).',
      'Printing or iterating a `PriorityQueue` shows heap order, not sorted order. Only repeated `poll()` gives sorted order.',
    ],
    table: {
      head: COST,
      rows: [
        ['offer', 'O(log n)'],
        ['poll', 'O(log n)'],
        ['peek', 'O(1)'],
        ['contains / remove(x)', 'O(n)'],
      ],
    },
    example: {
      title: 'Min-heap, max-heap and top 3',
      run: 'main',
      code: `PriorityQueue<Integer> minHeap = new PriorityQueue<>();
for (int x : new int[]{5, 1, 8, 3}) minHeap.offer(x);
System.out.println(minHeap.peek());
System.out.print("poll order: ");
while (!minHeap.isEmpty()) System.out.print(minHeap.poll() + " ");
System.out.println();

PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
maxHeap.addAll(List.of(5, 1, 8, 3));
System.out.println(maxHeap.poll());

int[] nums = {4, 10, 2, 7, 9, 1};
PriorityQueue<Integer> top = new PriorityQueue<>();   // min-heap of the 3 largest so far
for (int x : nums) {
    top.offer(x);
    if (top.size() > 3) top.poll();                    // drop the smallest
}
List<Integer> result = new ArrayList<>(top);
Collections.sort(result);
System.out.println(result);`,
      output: `1
poll order: 1 3 5 8
8
[7, 9, 10]`,
    },
  },

  greedy: {
    definition:
      'A greedy algorithm builds the answer by making the choice that looks best right now and never going back on it. It is correct only when you can show that the locally best choice never blocks the best overall answer.',
    points: [
      'Usually you sort first (by end time, deadline or size), then make one pass of choices.',
      'Prove it before trusting it. The **exchange argument** shows that any optimal solution can be changed step by step into the greedy one without getting worse.',
      'Activity selection: to fit the most meetings into one room, always pick the meeting that ends earliest.',
      'Greedy can fail. With coins {1, 3, 4} and amount 6, greedy takes 4 + 1 + 1 (3 coins), but 3 + 3 (2 coins) is better. That problem needs dynamic programming.',
      'Typical cost: O(n log n) for the sort plus O(n) for the pass.',
    ],
    example: {
      title: 'Activity selection, and where greedy fails',
      run: 'main',
      code: `int[][] meetings = {{1, 4}, {3, 5}, {0, 6}, {5, 7}, {8, 9}, {5, 9}};
Arrays.sort(meetings, (a, b) -> Integer.compare(a[1], b[1]));   // earliest end first
int count = 0, lastEnd = -1;
for (int[] m : meetings) {
    if (m[0] >= lastEnd) {          // starts after the last chosen meeting ends
        count++;
        lastEnd = m[1];
        System.out.print(Arrays.toString(m) + " ");
    }
}
System.out.println();
System.out.println(count + " meetings");

int[] coins = {4, 3, 1};            // largest first
int amount = 6, used = 0;
for (int c : coins) {
    while (amount >= c) {
        amount -= c;
        used++;
    }
}
System.out.println("greedy uses " + used + " coins; the best is 2 (3 + 3)");`,
      output: `[1, 4] [5, 7] [8, 9]
3 meetings
greedy uses 3 coins; the best is 2 (3 + 3)`,
    },
  },

  intervals: {
    definition:
      'Interval problems work with ranges [start, end], such as meetings or bookings. Nearly all of them begin by sorting the intervals by start.',
    points: [
      'Two intervals [a, b] and [c, d] overlap when `a <= d && c <= b`.',
      'Merging overlapping intervals: sort by start, then either extend the last merged interval or start a new one.',
      'Inserting an interval: copy the ones that end before it, merge the ones that overlap it, then copy the rest.',
      'Meeting rooms (the minimum number of rooms): sort the start and end times separately, or keep a min-heap of end times.',
      'Check whether touching intervals like [1, 2] and [2, 3] count as overlapping. The problem statement decides.',
    ],
    example: {
      title: 'Merge overlapping intervals',
      run: 'main',
      code: `int[][] intervals = {{8, 10}, {1, 3}, {2, 6}, {15, 18}, {9, 12}};
Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));   // by start
List<int[]> merged = new ArrayList<>();
for (int[] cur : intervals) {
    if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < cur[0]) {
        merged.add(cur);                              // no overlap: start a new one
    } else {
        int[] last = merged.get(merged.size() - 1);
        last[1] = Math.max(last[1], cur[1]);          // overlap: extend the last one
    }
}
for (int[] m : merged) System.out.print(Arrays.toString(m) + " ");
System.out.println();`,
      output: `[1, 6] [8, 12] [15, 18]`,
    },
  },

  matrix: {
    definition:
      'A matrix is a 2D array, `int[][] grid`, read as `grid[row][col]`. Matrix problems are about visiting cells in a particular order or moving between neighbouring cells.',
    points: [
      '`grid.length` is the number of rows and `grid[0].length` the number of columns.',
      'Row-by-row traversal uses two nested loops, rows outside and columns inside, and visits all m × n cells in O(m·n).',
      'For neighbours, use a direction array such as `{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}` and check the bounds before indexing.',
      'Spiral order walks one side at a time and shrinks four boundaries (top, bottom, left, right).',
      'Rotating an n × n matrix 90° clockwise in place = transpose it, then reverse each row.',
    ],
    example: {
      title: 'Rotate 90° and count neighbours',
      run: 'main',
      code: `int[][] m = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9}
};
int n = m.length;
for (int i = 0; i < n; i++)                  // transpose: swap across the diagonal
    for (int j = i + 1; j < n; j++) {
        int t = m[i][j];
        m[i][j] = m[j][i];
        m[j][i] = t;
    }
for (int[] row : m)                          // reverse each row
    for (int l = 0, r = n - 1; l < r; l++, r--) {
        int t = row[l];
        row[l] = row[r];
        row[r] = t;
    }
for (int[] row : m) System.out.println(Arrays.toString(row));

int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
int row0 = 0, col0 = 0, inside = 0;
for (int[] d : dirs) {
    int nr = row0 + d[0], nc = col0 + d[1];
    if (nr >= 0 && nr < n && nc >= 0 && nc < n) inside++;
}
System.out.println("corner (0,0) has " + inside + " neighbours");`,
      output: `[7, 4, 1]
[8, 5, 2]
[9, 6, 3]
corner (0,0) has 2 neighbours`,
    },
  },

  // ───────────────────────── Stage 5 ─────────────────────────
  graphs: {
    definition:
      'A graph is a set of vertices (nodes) connected by edges. Edges can be directed (one-way) or undirected (two-way), and they can carry weights such as distances.',
    points: [
      'Adjacency list: for each vertex, the list of its neighbours. It uses O(V + E) memory and is the usual choice.',
      'Adjacency matrix: a `boolean[V][V]` table. Checking an edge is O(1), but it needs O(V²) memory, so it suits only small or dense graphs.',
      'Build an undirected graph from an edge list by adding every edge in both directions.',
      'Trees, grids, dependency lists, road maps and social networks are all graphs.',
      'Graphs can have cycles and disconnected parts, so traversals need a visited set.',
    ],
    table: {
      head: ['', 'Adjacency list', 'Adjacency matrix'],
      rows: [
        ['memory', 'O(V + E)', 'O(V²)'],
        ['is there an edge u–v?', 'O(degree of u)', 'O(1)'],
        ['visit all neighbours of v', 'O(degree of v)', 'O(V)'],
      ],
    },
    example: {
      title: 'Adjacency list from an edge list',
      run: 'main',
      code: `int n = 5;
int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
for (int[] e : edges) {
    adj.get(e[0]).add(e[1]);   // undirected: add both directions
    adj.get(e[1]).add(e[0]);
}
for (int v = 0; v < n; v++) System.out.println(v + " -> " + adj.get(v));
System.out.println("degree of 3: " + adj.get(3).size());`,
      output: `0 -> [1, 2]
1 -> [0, 3]
2 -> [0, 3]
3 -> [1, 2, 4]
4 -> [3]
degree of 3: 3`,
    },
  },

  'graph-traversal': {
    definition:
      'Graph traversal visits every vertex reachable from a starting vertex. Breadth-first search (BFS) explores level by level with a queue; depth-first search (DFS) goes as deep as possible first, using recursion or a stack.',
    points: [
      'Always track visited vertices. Otherwise a cycle makes the search loop forever.',
      'In BFS, mark a vertex as visited when you add it to the queue, not when you remove it, so it is never queued twice.',
      'BFS finds the path with the fewest edges in an unweighted graph. DFS is the natural fit for connectivity, cycles and exploring all paths.',
      'Both run in O(V + E) with an adjacency list.',
      'Grids are graphs too: a cell\'s neighbours are up, down, left and right. Counting islands is a DFS from every unvisited land cell.',
    ],
    example: {
      title: 'BFS, DFS and connected components',
      run: 'class',
      code: `static List<List<Integer>> adj = new ArrayList<>();

static void dfs(int v, boolean[] seen, List<Integer> order) {
    seen[v] = true;
    order.add(v);
    for (int next : adj.get(v)) if (!seen[next]) dfs(next, seen, order);
}

public static void main(String[] args) {
    int n = 6;
    int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {4, 5}};
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);
        adj.get(e[1]).add(e[0]);
    }

    boolean[] seen = new boolean[n];
    List<Integer> bfs = new ArrayList<>();
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(0);
    seen[0] = true;                          // mark when queued
    while (!q.isEmpty()) {
        int v = q.poll();
        bfs.add(v);
        for (int next : adj.get(v)) {
            if (!seen[next]) {
                seen[next] = true;
                q.offer(next);
            }
        }
    }
    System.out.println("BFS: " + bfs);

    List<Integer> order = new ArrayList<>();
    dfs(0, new boolean[n], order);
    System.out.println("DFS: " + order);

    boolean[] visited = new boolean[n];
    int components = 0;
    for (int v = 0; v < n; v++) {
        if (!visited[v]) {
            components++;
            dfs(v, visited, new ArrayList<>());
        }
    }
    System.out.println("components: " + components);
}`,
      output: `BFS: [0, 1, 2, 3]
DFS: [0, 1, 3, 2]
components: 2`,
    },
  },

  'shortest-path': {
    definition:
      'A shortest-path algorithm finds the cheapest route between vertices. When every edge costs the same, BFS is enough; with non-negative weights, use Dijkstra\'s algorithm.',
    points: [
      'Unweighted graph: a BFS from the source gives `dist[v]` = the fewest edges to v, in O(V + E).',
      'Dijkstra repeatedly takes the unfinished vertex with the smallest known distance from a min-heap and **relaxes** its edges: `if (dist[u] + w < dist[v]) dist[v] = dist[u] + w`.',
      'With a `PriorityQueue`, Dijkstra runs in O((V + E) log V).',
      'Skip outdated heap entries: if a polled distance is larger than `dist[u]`, a shorter path was already found.',
      'Dijkstra is wrong with negative edge weights. Bellman-Ford handles them in O(V·E) and can detect negative cycles.',
    ],
    example: {
      title: "Dijkstra's algorithm",
      run: 'main',
      code: `int n = 5;
int[][] edges = {{0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 1}, {2, 3, 5}, {3, 4, 3}};   // from, to, weight
List<List<int[]>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
for (int[] e : edges) adj.get(e[0]).add(new int[]{e[1], e[2]});

int[] dist = new int[n];
Arrays.fill(dist, Integer.MAX_VALUE);
dist[0] = 0;
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));   // {vertex, distance}
pq.offer(new int[]{0, 0});
while (!pq.isEmpty()) {
    int[] top = pq.poll();
    int u = top[0];
    if (top[1] > dist[u]) continue;              // outdated entry
    for (int[] edge : adj.get(u)) {
        int v = edge[0], w = edge[1];
        if (dist[u] + w < dist[v]) {             // relax
            dist[v] = dist[u] + w;
            pq.offer(new int[]{v, dist[v]});
        }
    }
}
System.out.println(Arrays.toString(dist));`,
      output: `[0, 3, 1, 4, 7]`,
    },
  },

  'dynamic-programming': {
    definition:
      'Dynamic programming (DP) solves a problem by combining answers to smaller subproblems, storing each answer so it is computed only once.',
    points: [
      'DP applies when the same smaller question comes up again and again (overlapping subproblems) and the best answer is built from the best answers to smaller parts.',
      'Define the **state** in words first, for example `dp[a]` = the fewest coins that make amount a.',
      'Write the **transition**, how a state comes from smaller ones (`dp[a] = min(dp[a - c] + 1)` over every coin c), plus the base cases.',
      'Top-down (memoisation) is recursion plus a cache. Bottom-up (tabulation) fills an array from the smallest state upward.',
      'Cost = number of states × work per state. Often only the last few values are needed, which saves memory.',
    ],
    example: {
      title: 'Memoised Fibonacci and minimum coins',
      run: 'class',
      code: `static long[] memo = new long[51];

static long fib(int n) {                        // top-down with a cache
    if (n <= 1) return n;
    if (memo[n] != 0) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}

static int minCoins(int[] coins, int amount) {   // bottom-up
    int[] dp = new int[amount + 1];              // dp[a] = fewest coins for amount a
    Arrays.fill(dp, Integer.MAX_VALUE);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a && dp[a - c] != Integer.MAX_VALUE)
                dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount];
}

public static void main(String[] args) {
    System.out.println(fib(50));                       // instant thanks to the cache
    System.out.println(minCoins(new int[]{1, 3, 4}, 6)); // 3 + 3
}`,
      output: `12586269025
2`,
    },
  },

  tries: {
    definition:
      'A trie (prefix tree) stores strings character by character. Each node represents a prefix, and words that share a prefix share the same path from the root.',
    points: [
      'Each node has up to 26 children (for lowercase letters) and a flag that marks the end of a word.',
      'Insert and search take O(L), where L is the length of the word, no matter how many words are stored.',
      'Checking whether any word starts with a prefix is just as fast, which makes tries ideal for autocomplete.',
      'Store a count in every node to answer "how many words start with this prefix?".',
      'Tries trade memory for speed: there are many nodes, and each holds an array of children.',
    ],
    table: {
      head: COST,
      rows: [
        ['insert a word of length L', 'O(L)'],
        ['search for a word', 'O(L)'],
        ['starts-with check for a prefix', 'O(L)'],
      ],
    },
    example: {
      title: 'Insert, search and prefix counts',
      run: 'class',
      code: `static class TrieNode {
    TrieNode[] next = new TrieNode[26];
    boolean isWord;
    int count;                         // words that pass through this node
}

static TrieNode root = new TrieNode();

static void insert(String w) {
    TrieNode node = root;
    for (char c : w.toCharArray()) {
        int i = c - 'a';
        if (node.next[i] == null) node.next[i] = new TrieNode();
        node = node.next[i];
        node.count++;
    }
    node.isWord = true;
}

static TrieNode find(String s) {
    TrieNode node = root;
    for (char c : s.toCharArray()) {
        node = node.next[c - 'a'];
        if (node == null) return null;
    }
    return node;
}

public static void main(String[] args) {
    for (String w : new String[]{"car", "card", "care", "dog"}) insert(w);
    System.out.println(find("car").isWord);
    System.out.println(find("ca").isWord);              // a prefix, not a word
    System.out.println(find("car").count + " words start with car");
    System.out.println(find("cat") == null);
}`,
      output: `true
false
3 words start with car
true`,
    },
  },

  'union-find': {
    definition:
      'Union-Find (disjoint set union) tracks which elements belong to the same group. `find(x)` returns the representative of x\'s group, and `union(a, b)` merges two groups.',
    points: [
      'Start with `parent[i] = i`: every element is its own group.',
      '`find` follows parent links up to the root. **Path compression** points every node on the way directly at the root.',
      '`union` attaches one root under the other. **Union by rank** keeps the trees shallow.',
      'With both optimisations each operation is effectively O(1) (amortised inverse Ackermann).',
      'Typical uses: counting connected components, detecting a cycle in an undirected graph (an edge whose ends already share a root), and Kruskal\'s minimum spanning tree.',
    ],
    table: {
      head: COST,
      rows: [
        ['find', '≈ O(1) amortised'],
        ['union', '≈ O(1) amortised'],
        ['memory', 'O(n)'],
      ],
    },
    example: {
      title: 'Groups and cycle detection',
      run: 'class',
      code: `static int[] parent, rank;

static int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);   // path compression
    return parent[x];
}

static boolean union(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false;                         // already in the same group
    if (rank[ra] < rank[rb]) {
        int t = ra;
        ra = rb;
        rb = t;
    }
    parent[rb] = ra;                                    // attach the shorter tree
    if (rank[ra] == rank[rb]) rank[ra]++;
    return true;
}

public static void main(String[] args) {
    int n = 6;
    parent = new int[n];
    rank = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int groups = n;
    int[][] edges = {{0, 1}, {1, 2}, {3, 4}, {2, 0}};
    for (int[] e : edges) {
        if (union(e[0], e[1])) groups--;
        else System.out.println("edge " + e[0] + "-" + e[1] + " makes a cycle");
    }
    System.out.println(groups + " groups");
    System.out.println(find(0) == find(2));
    System.out.println(find(0) == find(3));
}`,
      output: `edge 2-0 makes a cycle
3 groups
true
false`,
    },
  },

  'advanced-backtracking': {
    definition:
      'Advanced backtracking is still choose → explore → un-choose, but with strong pruning and compact state, so that huge search spaces become small enough to search.',
    points: [
      'Prune early: check the constraints as soon as a choice is made, not after the whole candidate is built.',
      'Keep constraint checks O(1) with boolean arrays or bitmasks: used columns and diagonals in N-Queens, or used digits per row, column and box in Sudoku.',
      'A bitmask stores a set of small numbers in one int: `mask | (1 << i)` adds i and `(mask >> i) & 1` tests it.',
      'Try the most constrained choice first, such as the empty Sudoku cell with the fewest options. It shrinks the search tree.',
      'Memoising on the state (for example the mask) turns some backtracking problems into bitmask DP.',
    ],
    example: {
      title: 'N-Queens with bitmasks',
      run: 'class',
      code: `static int count;

static void place(int row, int n, int cols, int diag1, int diag2) {
    if (row == n) {
        count++;
        return;
    }
    for (int c = 0; c < n; c++) {
        int d1 = row + c, d2 = row - c + n - 1;
        boolean attacked = ((cols >> c) & 1) == 1 || ((diag1 >> d1) & 1) == 1 || ((diag2 >> d2) & 1) == 1;
        if (attacked) continue;                                   // prune
        place(row + 1, n, cols | (1 << c), diag1 | (1 << d1), diag2 | (1 << d2));
    }
}

public static void main(String[] args) {
    for (int n = 4; n <= 8; n++) {
        count = 0;
        place(0, n, 0, 0, 0);
        System.out.println(n + " queens: " + count + " solutions");
    }
}`,
      output: `4 queens: 2 solutions
5 queens: 10 solutions
6 queens: 4 solutions
7 queens: 40 solutions
8 queens: 92 solutions`,
    },
  },
};

/** A complete program for the Playground, built from an example snippet. */
export function exampleProgram(example) {
  const indent = (s, n) =>
    s
      .split('\n')
      .map((l) => (l ? ' '.repeat(n) + l : l))
      .join('\n');
  if (example.run === 'class') return `import java.util.*;\n\npublic class Main {\n${indent(example.code, 4)}\n}\n`;
  return `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n${indent(example.code, 8)}\n    }\n}\n`;
}
