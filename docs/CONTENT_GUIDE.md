# Content authoring guide

All learning material is plain JavaScript data in `src/content/`. Components render it; no React code is needed to add a module or a problem. After any change run:

```bash
npm run validate        # structure, references, JS reference solutions
npm run validate:java   # Java snippets' printed output + Java solutions on the tests
npm run db:seed         # then re-run supabase/seed.sql if you use Supabase
```

## 1. Add a topic module

1. Make sure the topic exists in `roadmap.js` and set `module: '<module-id>'` on it.
2. Create `src/content/modules/<name>.js` exporting:

```js
export default {
  id: 'stack',               // also the lesson id and URL: /learn/stack
  topicId: 'stack',
  title: 'Stack',
  subtitle: 'One line',
  estimatedMinutes: 60,
  objectives: ['…'],
  sections: [ /* see below */ ],
  exercises: [ /* see section 3 */ ],
  revision: [{ q: 'question', a: 'answer' }],                  // flashcards
  keyIdeas: [{ idea: 'LIFO order', keywords: ['lifo', 'last in'] }], // own-words keyword check
  modelExplanation: 'A model answer shown after the learner saves theirs.',
};
```

3. Add `src/content/assessments/<name>.js` and list it in `assessments/index.js`.

### Sections

```js
{
  id: 'what',              // unique within the module
  step: 'concept',         // concept | why | java | examples | dryrun | guided | pattern | solutions | practice | summary
  title: 'What is a stack?',
  blocks: [ … ],
  alt: [ … ],              // optional "Explain differently" blocks
  exercises: ['st-e1'],    // section completes when all are answered correctly
  problems: ['valid-parentheses'], requireAttempts: 2, // practice sections complete after N submitted attempts
}
```

A section with neither `exercises` nor `problems` completes when the learner clicks **I understand this**.

### Blocks

| type | fields |
| --- | --- |
| `text` | `md`: paragraphs, `- ` lists, `**bold**`, `` `code` ``, `[link](/practice/id)` |
| `heading` | `text` |
| `code` | `code`, `title?`, `output?`, `note?`, `run?: 'main' \| 'class'` (validated by `validate:java`) |
| `callout` | `tone: info \| tip \| warning \| danger \| neutral \| purple`, `title?`, `md` |
| `list` / `steps` / `keypoints` / `mistakes` | `items: [md]` |
| `table` | `columns: []`, `rows: [[md]]` |
| `compare` | `columns: [{ title, md, code? }]` |
| `operations` | `items: [{ name, returns, md, code, output, run? }]` |
| `example` | `input`, `output`, `explain?` |
| `dryrun` | `code`, `input?`, `steps: [{ line, note, vars?, array?, map?, set?, bits?, output? }]` |
| `viz` | `name: hashmap \| hashset \| bits \| bit-ops \| binary-search \| two-pointers \| array-index \| string-index` |
| `exercise` | `id` (defined in `exercises`) |
| `problems` | `ids` (grouped by level automatically) |
| `solutions` | `problemId`: embeds the Multiple Solution Explorer |
| `transfer` | `title?`, `items: [{ title, problemId?, same, changes }]` |
| `revision` / `explain` | no fields: flashcards and the own-words box |

Dry-run state shapes: `array: { values, labels?, highlight?, ok?, bad?, dim?, pointers: { name: index } }`, `map: { entries: [[k, v]], added?, changed? }`, `set: { values, added? }`, `bits: { rows: [{ label, value, hl? }], width }`.

### Runnable snippets

`run: 'main'` places the code inside `public static void main` (with `java.util.*` imported). `run: 'class'` places it in a class body, so it must contain its own `main`. The printed output must equal `output` exactly (trailing spaces ignored). Use small `Integer` / `Character` keys when printing HashMaps so the order is stable.

## 2. Add a problem

Add an object to `src/content/problems/<topic>.js`:

```js
{
  id: 'valid-parentheses', title: 'Valid Parentheses', topicId: 'stack',
  level: 'basic',                        // basic | intermediate | advanced
  patterns: ['stack-matching'],
  assessmentOnly: false,                 // true = hidden until that topic's assessment
  statement: 'md', examples: [{ input, output, explain? }], constraints: ['md'],
  understand: { asking, input, output },
  thinking: ['md'], hints: ['nudge', 'stronger', 'key idea'],
  solutions: [{
    id, name, idea, code /* Java method(s) */, steps: ['md'], dryrun?: { code, steps },
    time, space, pros: [], cons: [], when,
  }],
  noAlternatives?: 'md: why there is only one sensible approach (or why bit tricks are invalid)',
  whyItWorks, mistakes: [], edgeCases: [], variations: [{ title, note, problemId? }],
  transfer?: { pattern, same, changes },
  workspace: {
    javaSignature: 'public boolean isValid(String s)',
    js: { fn: 'isValid', params: ['s'], compare: 'exact', tests: [{ args: ['()'], expected: true }], reference: 'function isValid(s) {…}' },
  },
}
```

`compare` modes: `exact`, `unordered` (array order ignored), `groups` (list of lists, both levels unordered), `float`.
`validate:java` turns the JS test arguments into Java literals for `int`, `int[]`, `String`, `String[]` and `char` parameters. Extend `javaLiteral` in `scripts/validate-java.mjs` for other types.

## 3. Exercises

Common fields: `id`, `type`, `level`, `title`, `prompt?`, `hints?`, `explain` (shown when correct or on request), `remedy?` (shown when struggling).

| type | specific fields |
| --- | --- |
| `predict` | `code`, `answer`, `accept?: []`, `wrong?: { 'answer': 'feedback' }`, `run?` |
| `fill` | `code` with `[[0]]`, `[[1]]` markers; `blanks: [{ accept: [], wrong?: {}, placeholder? }]` |
| `bug` | `code`, `bugLine`, `lineFeedback?: { line: 'why fine' }`, `fixes: [{ text, correct?, feedback }]` |
| `trace` | `code?`, `columns: [{ key, label, given? }]`, `rows: [{ key: value }]`, `cellFeedback?: { key: 'hint' }` |
| `choose` / `compare` / `optimize` / `mcq` | `code?`, `state?` (same shapes as dry-run steps), `multi?`, `options: [{ text, correct?, feedback }]` |
| `implement` | `javaStarter?`, `js: { fn, params, tests, reference, compare? }` |

Every option needs `feedback`. The validator rejects options without it, because a bare "wrong" teaches nothing.

## 4. Topic overviews

Roadmap topics without a full module get an overview page from `src/content/overviews.js`, keyed by topic id:

```js
'linked-list': {
  definition: 'One or two plain sentences.',
  points: ['4-5 key points; inline code and **bold** work'],
  table: { head: ['Operation', 'Time'], rows: [['insert at head', 'O(1)']] }, // optional
  example: { title, run: 'main' | 'class', code, output },
},
```

`run` works like lesson snippets: `'main'` is the body of `main`, `'class'` is class members (static methods, nested `static class` types, `main`). `npm run validate` requires an overview for every topic without a module and runs every example in the in-browser runner; `npm run validate:java` runs them with real Java. Both compare the printed output with `output`. The page's **Run in Playground** button opens the example as a full program.

When you later write a full module for a topic, set `module` on the topic in `roadmap.js`; the overview is then no longer shown.

## 5. Assessments

```js
export default {
  topicId, title, intro, passing: 0.7,
  items: [{ id, dimension: 'concept' | 'pattern' | 'complexity' | 'edge', prompt, code?, multi?, options }],
  implementation: { problemId /* must be assessmentOnly */, note },
  explain: { prompt, keyIdeas: [{ idea, keywords }], model },
}
```

Scores: each question dimension is the fraction correct; implementation is 1 when the unseen problem is solved (all tests pass in Java or JavaScript; a self-check is offered only when the code uses a Java feature the in-browser runner does not support); correctness is the test pass ratio; explanation is the key-idea coverage. A pass requires the overall average ≥ `passing` **and** a solved implementation.
