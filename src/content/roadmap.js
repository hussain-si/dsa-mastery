// DSA roadmap: stages, topics and dependencies.
// `module` names the learning module in ./modules when one has been written.
// `coveredIn` points to a module that teaches the topic as part of another.

export const STAGES = [
  {
    id: 1,
    title: 'Java Foundations for DSA',
    summary: 'The Java you need before any data structure: values, control flow, arrays, strings and cost analysis.',
  },
  {
    id: 2,
    title: 'Basic Data Structures',
    summary: 'The standard Java collections and when each one is the right tool.',
  },
  {
    id: 3,
    title: 'Core Problem-Solving Patterns',
    summary: 'Reusable patterns that turn brute-force solutions into efficient ones.',
  },
  {
    id: 4,
    title: 'Intermediate DSA',
    summary: 'Hierarchical structures, ordering structures and greedy reasoning.',
  },
  {
    id: 5,
    title: 'Advanced DSA',
    summary: 'Graphs, dynamic programming, bits and specialised structures.',
  },
];

const T = (id, stage, title, summary, prerequisites, extra = {}) => ({ id, stage, title, summary, prerequisites, ...extra });

export const TOPICS = [
  // Stage 1
  T('variables', 1, 'Variables', 'Declaring, assigning and updating values.', [], {
    learn: ['Declaration vs assignment', 'Scope inside blocks and loops', 'final variables'],
  }),
  T('data-types', 1, 'Data types', 'Primitive types, wrapper types and their ranges.', ['variables'], {
    learn: ['int, long, double, char, boolean', 'Integer overflow and when to use long', 'Wrapper classes and autoboxing'],
  }),
  T('operators', 1, 'Operators', 'Arithmetic, comparison, logical and integer division.', ['data-types'], {
    learn: ['Integer division and %', 'Operator precedence', 'Short-circuit && and ||', 'Compound assignment (+=, ++)'],
  }),
  T('conditionals', 1, 'Conditional statements', 'Making decisions with if/else and switch.', ['operators'], {
    learn: ['if / else if / else chains', 'switch expressions', 'Guard clauses for edge cases'],
  }),
  T('loops', 1, 'Loops', 'for, while and for-each loops; loop invariants.', ['conditionals'], {
    learn: ['Counting loops and off-by-one errors', 'while loops with changing conditions', 'break and continue', 'Nested loops'],
  }),
  T('arrays', 1, 'Arrays', 'Fixed-size indexed storage, traversal and in-place updates.', ['loops'], { module: 'arrays' }),
  T('strings', 1, 'Strings', 'Immutable character sequences, StringBuilder and char arithmetic.', ['arrays'], { module: 'strings' }),
  T('methods', 1, 'Methods', 'Parameters, return values and pass-by-value.', ['loops'], {
    learn: ['Method signatures', 'Returning arrays and objects', 'Pass-by-value of references', 'Static helper methods'],
  }),
  T('collections-basics', 1, 'Basic Java collections', 'The Collection framework at a glance: List, Set, Map.', ['arrays', 'methods'], {
    learn: ['List vs Set vs Map', 'Generics and wrapper types', 'Iterating collections'],
    coveredIn: { topic: 'hashmap', note: 'Map, Set and generics basics are taught at the start of the HashMap and HashSet modules.' },
  }),
  T('time-complexity', 1, 'Time complexity', 'Counting how work grows with input size (Big-O).', ['loops', 'arrays'], {
    learn: ['O(1), O(log n), O(n), O(n log n), O(n²)', 'Counting loop iterations', 'Best, average and worst case'],
    coveredIn: { topic: 'arrays', note: 'The Arrays module introduces Big-O by counting loop iterations; every problem analyses its complexity.' },
  }),
  T('space-complexity', 1, 'Space complexity', 'Extra memory used by an algorithm.', ['time-complexity'], {
    learn: ['Auxiliary space vs input space', 'In-place algorithms', 'Recursion stack space'],
    coveredIn: { topic: 'arrays', note: 'In-place vs extra-array solutions in the Arrays module show space trade-offs.' },
  }),

  // Stage 2
  T('arraylist', 2, 'ArrayList', 'Resizable arrays: add, get, set, remove.', ['collections-basics', 'arrays'], {
    learn: ['add / get / set / remove', 'Amortised O(1) append', 'Converting between arrays and lists'],
  }),
  T('hashmap', 2, 'HashMap', 'Key-value storage with average O(1) lookup; the workhorse of counting problems.', ['collections-basics', 'strings'], {
    module: 'hashmap',
  }),
  T('hashset', 2, 'HashSet', 'Unique elements with O(1) membership checks.', ['hashmap'], { module: 'hashset' }),
  T('linked-list', 2, 'Linked List', 'Nodes and references; insertion without shifting.', ['arraylist'], {
    learn: ['Node class and traversal', 'Insert and delete', 'Reversal', 'Fast and slow pointers'],
  }),
  T('stack', 2, 'Stack', 'Last-in first-out processing.', ['arraylist'], {
    learn: ['push / pop / peek with ArrayDeque', 'Balanced brackets', 'Monotonic stack'],
  }),
  T('queue', 2, 'Queue', 'First-in first-out processing.', ['linked-list'], {
    learn: ['offer / poll / peek', 'Queue for level-by-level processing'],
  }),
  T('deque', 2, 'Deque', 'Double-ended queue; stack and queue in one.', ['stack', 'queue'], {
    learn: ['ArrayDeque operations at both ends', 'Sliding window maximum (monotonic deque)'],
  }),

  // Stage 3
  T('frequency-counting', 3, 'Frequency Counting', 'Count occurrences to answer "how many" and "which" questions.', ['hashmap'], {
    learn: ['Counting with HashMap and int[26]', 'Comparing two frequency tables'],
    coveredIn: { topic: 'hashmap', note: 'Frequency counting is taught in depth in the HashMap module.' },
  }),
  T('two-pointers', 3, 'Two Pointers', 'Two indices moving through data to avoid nested loops.', ['arrays', 'strings'], { module: 'two-pointers' }),
  T('sliding-window', 3, 'Sliding Window', 'Maintain a moving range instead of recomputing it.', ['two-pointers', 'hashmap'], {
    learn: ['Fixed-size windows', 'Variable windows with a condition', 'Window + HashMap counts'],
  }),
  T('prefix-sum', 3, 'Prefix Sum', 'Precompute running totals for O(1) range sums.', ['arrays'], {
    learn: ['Building a prefix array', 'Range sum queries', 'Prefix sum + HashMap for subarray counts'],
    coveredIn: { topic: 'hashmap', note: 'Running sums and the prefix-sum + HashMap pattern appear in the Arrays and HashMap modules.' },
  }),
  T('binary-search', 3, 'Binary Search', 'Halve the search space each step on sorted or monotonic data.', ['arrays', 'time-complexity'], {
    module: 'binary-search',
  }),
  T('sorting', 3, 'Sorting', 'Arrays.sort, comparators, and sorting as a preprocessing step.', ['arrays', 'time-complexity'], {
    learn: ['Arrays.sort and Collections.sort', 'Custom comparators', 'Merge sort and quick sort ideas'],
  }),
  T('recursion', 3, 'Recursion', 'Functions that solve smaller copies of the same problem.', ['methods'], {
    learn: ['Base case and recursive case', 'Call stack tracing', 'Recursion vs iteration'],
  }),
  T('backtracking', 3, 'Backtracking', 'Build candidates step by step and undo choices.', ['recursion', 'arraylist'], {
    learn: ['Choose / explore / un-choose', 'Subsets and permutations', 'Pruning'],
  }),

  // Stage 4
  T('trees', 4, 'Trees', 'Hierarchical nodes; DFS and BFS traversals.', ['recursion', 'queue'], {
    learn: ['TreeNode and traversals', 'Height and depth', 'Level-order traversal'],
  }),
  T('bst', 4, 'Binary Search Trees', 'Ordered trees with O(log n) search when balanced.', ['trees', 'binary-search'], {
    learn: ['BST property', 'Search, insert, delete', 'In-order traversal is sorted'],
  }),
  T('heaps', 4, 'Heaps', 'Complete binary trees that keep the min or max on top.', ['trees', 'arrays'], {
    learn: ['Heap property', 'Array representation', 'Heapify up and down'],
  }),
  T('priority-queue', 4, 'Priority Queue', "Java's PriorityQueue for top-k and scheduling problems.", ['heaps'], {
    learn: ['Min-heap and max-heap in Java', 'Top-k elements', 'Merging sorted lists'],
  }),
  T('greedy', 4, 'Greedy Algorithms', 'Make the locally best choice when it is provably safe.', ['sorting', 'priority-queue'], {
    learn: ['Exchange argument', 'Activity selection', 'When greedy fails'],
  }),
  T('intervals', 4, 'Intervals', 'Merging, inserting and scheduling ranges.', ['sorting', 'greedy'], {
    learn: ['Sort by start', 'Merge overlapping intervals', 'Meeting rooms'],
  }),
  T('matrix', 4, 'Matrix problems', '2D traversal, rotation and search.', ['arrays', 'loops'], {
    learn: ['Row/column traversal', 'Spiral order', 'Rotate in place'],
  }),

  // Stage 5
  T('graphs', 5, 'Graphs', 'Vertices, edges and adjacency lists.', ['hashmap', 'arraylist'], {
    learn: ['Adjacency list vs matrix', 'Directed vs undirected', 'Building graphs from edge lists'],
  }),
  T('graph-traversal', 5, 'Graph Traversal', 'BFS and DFS on graphs and grids.', ['graphs', 'queue', 'recursion'], {
    learn: ['BFS with a queue', 'DFS with recursion', 'Visited sets', 'Connected components'],
  }),
  T('shortest-path', 5, 'Shortest Path', "BFS for unweighted graphs, Dijkstra's for weighted.", ['graph-traversal', 'priority-queue'], {
    learn: ['BFS distances', "Dijkstra's algorithm", 'Negative weights and Bellman-Ford'],
  }),
  T('dynamic-programming', 5, 'Dynamic Programming', 'Reuse answers to overlapping subproblems.', ['recursion', 'arrays'], {
    learn: ['State and transition', 'Memoisation vs tabulation', '1D and 2D DP'],
  }),
  T('bit-manipulation', 5, 'Bit Manipulation', 'Binary representation and bitwise operators.', ['operators', 'data-types', 'arrays'], {
    module: 'bit-manipulation',
  }),
  T('tries', 5, 'Tries', 'Prefix trees for fast prefix queries.', ['trees', 'hashmap', 'strings'], {
    learn: ['Trie node structure', 'Insert and search', 'Prefix counting'],
  }),
  T('union-find', 5, 'Union Find', 'Disjoint sets with near-constant union and find.', ['graphs', 'arrays'], {
    learn: ['Parent array', 'Path compression', 'Union by rank'],
  }),
  T('advanced-backtracking', 5, 'Advanced Backtracking', 'Pruning, bitmask state and constraint search.', ['backtracking', 'bit-manipulation'], {
    learn: ['N-Queens', 'Sudoku solver', 'Bitmask pruning'],
  }),
];

export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

/** Topics in recommended learning order: stage order, then a dependency-respecting order. */
export function orderedTopics() {
  const seen = new Set();
  const out = [];
  const visit = (id) => {
    if (seen.has(id)) return;
    seen.add(id);
    const t = TOPIC_BY_ID[id];
    (t.prerequisites || []).forEach(visit);
    out.push(t);
  };
  for (const s of STAGES) TOPICS.filter((t) => t.stage === s.id).forEach((t) => visit(t.id));
  return out;
}

/** Topics that depend directly on `id`. */
export function dependents(id) {
  return TOPICS.filter((t) => t.prerequisites.includes(id));
}
