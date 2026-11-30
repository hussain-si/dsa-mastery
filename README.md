# DSA Mastery

A personal Data Structures & Algorithms tutor for Java. Each topic is taught from the basics, practised through interactive exercises, and finished with an unseen-problem assessment. The goal is to solve unfamiliar problems on your own, not to memorise a problem bank.

Built with React (Vite, JavaScript), plain CSS, and Supabase for persistence. It deploys to Vercel as a static site. No paid AI API, no paid backend, and no Java execution service is required.

---

## What is inside

| Area | What it does |
| --- | --- |
| **Dashboard** | Continue Learning (opens the last unfinished lesson section), current topic, today's targets, real counts, weekly activity, recent activity |
| **DSA Roadmap** | 5 stages, 41 topics, explicit prerequisites ("Requires: …", "Unlocks: …"), status per topic. Topics without a full module have an overview page: a simple definition, key points, a cost table where useful, and a runnable Java example |
| **Learn Concepts** | 7 complete modules: Arrays, Strings, HashMap, HashSet, Binary Search, Two Pointers, Bit Manipulation |
| **Practice Problems** | 39 practice problems, basic → advanced, plus 7 hidden unseen assessment problems |
| **Solution Explorer** | 117 solutions: brute force → optimal, code, dry runs, complexity, trade-offs, "when to use", and an explanation of why bit tricks are or are not valid |
| **Code Playground** | Run Java programs (`main`, with stdin for `Scanner`) or JavaScript, and save snippets |
| **Revision Center** | Easy / Understood / Needs Practice / Difficult / Revise Later, spaced intervals, "solve again without the solution" |
| **My Notes** | Notes linked to topics/problems, plus bookmarks |
| **Progress Analytics** | Computed only from recorded activity: solved independently vs with hints vs after the solution, streaks, consistency, revision completion |
| **Settings** | Account (change password), theme, code colours (VS Code Light, VS Code Dark, Darcula), editor, hint mode (adaptive / always / minimal), daily targets, export, reset, Supabase connection test |

### How a module teaches

Every module follows the same path: **concept → why it matters → Java operations → step-by-step examples → dry run → guided exercises → patterns and transfer → multiple solutions → independent practice → summary and revision**.

- **Exercise types:** Predict the Output, Fill in the Blanks, Find the Bug, Dry Run (trace tables), Choose the Next Step, Compare Approaches, Optimize, Concept Check, Implement the Logic. Wrong answers get specific feedback (known mistakes, which lines or cells are wrong), never a bare "wrong".
- **Interactive labs:** a HashMap/HashSet lab that uses Java's real `String.hashCode()` and bucket indexing; a bit-operator explorer with a "predict the bits" mode; a binary converter; binary-search and two-pointer labs where you make each decision; and array/string indexing labs.
- **Adaptive support:** after 4+ exercises the topic switches to *strong* (hints hidden until a mistake), *on track*, or *needs support* (earlier hints, "Explain differently", remediation prompts).
- **Mastery is evidence-based.** A topic is mastered only when all 8 criteria hold: own-words explanation, basic operations, independent basic **and** intermediate solves (no hints, no solution), plus the assessment's pattern, unfamiliar-problem, explanation, edge-case and complexity scores. Opening a lesson or viewing a solution never counts.

### Java runs in the browser

Java code is compiled and executed **in the browser**, with no server and no paid API. `src/execution/java` holds a Java compiler (parser, static type checker, code generator) and a runtime library that follows Java semantics:

- `int` overflow and integer division, `long` as 64-bit, `char` arithmetic, boxing and `NullPointerException` on unboxing `null`, the `Integer` cache for `==`, and `==` vs `equals` on strings
- bounds-checked arrays (`ArrayIndexOutOfBoundsException` with Java's message), `ArithmeticException: / by zero`, `StackOverflowError`, `ConcurrentModificationException`
- `HashMap`/`HashSet` iteration and printing in **Java's bucket order**, plus `LinkedHashMap`, `TreeMap`/`TreeSet`, `ArrayList`, `LinkedList`, `ArrayDeque`, `Stack` and `PriorityQueue` (with Java's heap order), `StringBuilder`, `Math`, `Arrays`, `Collections`, `Comparator`, lambdas, method references, generics, user classes, interfaces, inheritance, exceptions and `Scanner`
- javac-style compile errors with line numbers (missing `;`, unknown symbols, incompatible types, lossy conversions, missing return, static context), and runtime exceptions reported with the line that failed

Code runs in a sandboxed Web Worker with a time limit, so infinite loops are stopped. Passing all tests records a **verified** solve. Java streams, enums, records, anonymous classes and reflection are not supported; the compiler says so clearly. Learners can then use loops, or fall back to an explicit self-check.

**How it is verified.** `npm run validate` runs every lesson snippet and every Java solution through the in-browser runner and requires output identical to what real `javac`/`java` produced (`npm run validate:java` checks those expectations against a JDK). The workspace also has a JavaScript tab, and the Playground runs both languages.

The editor is Monaco (bundled with the app, so it works offline): Java syntax colours, error squiggles from the compiler, and suggestions while typing. **Settings → Code colours** switches the editor and all code examples between VS Code Light, VS Code Dark and Darcula (IntelliJ IDEA), or follows the app theme. Typing `map.` lists `HashMap` methods with signatures; snippets include `sout`, `fori`, `foreach`, `main`, `freq` and `binarysearch`.

### Content you can trust

All teaching content is plain data in `src/content/`, separate from the React components. Two validators check it:

- `npm run validate`: structure and references, every exercise's answers and feedback, dry-run line numbers, and **every JavaScript reference solution against its tests**.
- `npm run validate` also runs the in-browser Java runner on every snippet and solution and compares with the javac-verified expectations.
- `npm run validate:java` (needs a JDK): compiles and runs **every Java snippet** with real Java and checks its printed output against the lesson text, then runs **every Java solution against the problem's test cases**.

---

## Quick start (local)

Requirements: Node.js 18+ (20 or 22 recommended). A JDK 17+ is optional, only needed for `npm run validate:java`.

```bash
npm install
npm run dev          # http://localhost:5173
```

Without Supabase variables, the app stores progress in your browser (localStorage). That is enough to use everything locally.

Other scripts:

```bash
npm run build          # production build into dist/
npm run preview        # serve the build at http://localhost:4173
npm run validate       # content structure, JS reference tests, in-browser Java runner
npm run validate:java  # compile/run Java snippets and solutions (JDK required)
npm run db:seed        # regenerate supabase/seed.sql from src/content
npm run check          # validate + build
npm run hash-password  # print VITE_LOGIN_* lines for a fixed email + password login
```

---

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com) (the free tier is fine).
2. Open **SQL Editor** and run, in order:
   1. [`supabase/schema.sql`](supabase/schema.sql): tables, indexes, triggers, Row Level Security
   2. [`supabase/seed.sql`](supabase/seed.sql): the content catalogue (topics, lessons, exercises, problems, solutions, assessments) and the demo profile

   If the editor rejects the large seed file, run it with psql instead: `psql "<connection string>" -f supabase/seed.sql` (Project Settings → Database → Connection string).
3. Copy `.env.example` to `.env.local` and set:
   ```bash
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```
   Use the **anon / publishable** key only. The app refuses to start Supabase with a `service_role` or `sb_secret_` key, because anything prefixed `VITE_` is shipped to the browser.
4. Restart `npm run dev`. The sidebar shows "Storage: Supabase". **Settings → Test Supabase connection** reads the catalogue and the demo profile.

Whenever you change content, run `npm run db:seed` and re-run `supabase/seed.sql`. The seed upserts and never deletes user data. If you skip this, saving attempts for new exercises fails with a clear "run seed.sql again" message, because user tables reference content ids by foreign key.

### Data model

| Content (read-only for the app) | User data (per profile, RLS-protected) |
| --- | --- |
| `topics`, `topic_dependencies`, `lessons`, `exercises`, `problems`, `solutions`, `assessments` | `profiles`, `lesson_progress`, `exercise_attempts`, `problem_attempts`, `saved_solutions`, `playground_snippets`, `notes`, `bookmarks`, `revision_items`, `revision_reviews`, `topic_progress`, `mastery_assessments`, `activity_events` |

Profile ids are UUIDs, and every RLS policy goes through one function, `public.app_profile_id()`. Moving to real authentication means redefining that function as `auth.uid()`, with no table changes.

### Signing in (email and password)

The app has an email and password sign-in that does **not** use Supabase Auth. The password is never sent anywhere and never stored in plain text: only a salted PBKDF2-SHA256 hash (600,000 iterations) is kept. Nothing about the login is stored in Supabase.

- **Locally, with no extra setup**, the first visit asks you to *create your login*. It is stored in that browser (`localStorage`). Settings → Account lets you change the password and shows the lines needed to use the same login elsewhere.
- **For a fixed login** (the same on every device, and **required for a deployed site that uses Supabase**), set these variables. Generate them with `npm run hash-password -- you@example.com`, or copy them from Settings → Account:
  ```bash
  VITE_LOGIN_EMAIL=you@example.com
  VITE_LOGIN_PASSWORD_HASH=pbkdf2-sha256:600000:…
  VITE_LOGIN_NAME=Your name        # optional
  ```
  A production build with Supabase but without these variables shows setup instructions instead of letting each visitor create a login.

**This is not real security.** The check runs in the browser, so someone with technical skill can bypass the screen, and the hash in the bundle can be attacked offline if the password is weak (use a long one). With Supabase configured, RLS restricts the public anon key to the single demo profile, but anyone who has that key can read or change it. Keep the deployment private (for example Vercel Deployment Protection), or follow [docs/SECURITY.md](docs/SECURITY.md) to enable Supabase Auth.

---

## Deploying to Vercel

1. Push the project to GitHub (see below).
2. In Vercel: **Add New → Project**, import the repository. The framework preset is detected as **Vite** (`vercel.json` also sets the build command and output directory).
3. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production (and Preview if you want), plus `VITE_LOGIN_EMAIL` and `VITE_LOGIN_PASSWORD_HASH` (see *Signing in*). Leave the Supabase variables out to deploy a browser-storage-only version.
4. Deploy. `vercel.json` rewrites all routes to `index.html`, so deep links like `/learn/hashmap` work on refresh.

Environment variables are compiled into the bundle at build time. Redeploy after changing them.

## GitHub repository setup

```bash
cd dsa-mastery
git init
git add .
git commit -m "Initial commit: DSA Mastery"
git branch -M main
git remote add origin https://github.com/<you>/dsa-mastery.git
git push -u origin main
```

`.env.local` is ignored by `.gitignore`, so keys are never committed. A private repository is recommended while the app uses the demo profile.

---

## Project structure

```
src/
  content/              all teaching content (plain JS data, no React)
    roadmap.js          stages, topics, prerequisites
    modules/*.js        one lesson module per topic (sections, blocks, exercises, revision, key ideas)
    problems/*.js       problems with solutions, dry runs, JS tests, reference code
    assessments/*.js    unseen-problem assessments
    index.js            registry and helpers (auto-discovers modules/problems)
  components/
    layout/             app shell, sidebar, topbar, search
    lesson/             block renderer, dry-run player, state views, revision cards, explanation box
    exercises/          exercise card + one body per exercise type
    problems/           code task (Java/JS editors, test runner), solution explorer, statement
    visualizers/        map/set lab, bit labs, binary-search and two-pointer labs, index labs
    code/               highlighter, read-only code block, Monaco editor with plain fallback
    ui/                 small shared UI pieces
  data/
    store.jsx           in-memory state + ordered persistence writes
    adapters/           localStorage and Supabase adapters (same interface)
    selectors/          progress, mastery, analytics, revision schedule, recommendations
  execution/            runner interface, sandbox worker, result comparison
    java/               in-browser Java compiler (parser, type checker, codegen) and runtime library
  pages/                one file per route
scripts/                content validators and seed generator
supabase/               schema.sql, seed.sql (generated)
docs/                   security, content authoring, Java execution
```

## Adding content

New modules and problems are content files. No component changes are needed, and the registry picks them up automatically. See [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) for the formats, then run `npm run validate`, `npm run validate:java` and `npm run db:seed`.

Topics in the roadmap without a module show an overview from `src/content/overviews.js` (definition, key points, a verified Java example, prerequisites and what they unlock) and are marked "Overview" on the roadmap.
