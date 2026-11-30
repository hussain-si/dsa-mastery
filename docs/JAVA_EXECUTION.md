# Java execution

Java code typed by the learner runs entirely in the browser. There is no server, no JVM download and no paid API.

## How it works

```
Java source ──► parser.js ──► compiler.js (types + Java semantics) ──► generated code ──► worker.js (sandbox, time limit)
                                                                          │
                                                       runtime.js (String, collections, exceptions, …)
```

| File | Role |
| --- | --- |
| `src/execution/java/parser.js` | Lexer and recursive-descent parser for Java: classes, interfaces, generics, lambdas, method references, switch (classic and arrow), try/catch, labels |
| `src/execution/java/compiler.js` | Static type checker and code generator. Types decide semantics: `int` vs `long` vs `double` arithmetic, `char` arithmetic, string concatenation, boxing/unboxing, overload resolution. Produces javac-style compile errors |
| `src/execution/java/runtime.js` | Runtime library: `String`/`StringBuilder`, boxed types, `Math`, `Arrays`, `Collections`, `List`/`Set`/`Map`/`Deque`/`PriorityQueue` implementations with Java behaviour (including `HashMap` bucket order and `PriorityQueue` heap order), exceptions with Java messages, `String.format`, `Scanner` |
| `src/execution/java/index.js` | `runJavaTests({ source, signature, tests })` and `runJavaMain({ source, stdin })` |
| `src/execution/worker.js` | Runs Java and JavaScript off the main thread; the page terminates it after the time limit |
| `src/execution/runners.js` | `javaRunner` / `javascriptRunner` with one interface used by the UI |

### Value representation

| Java | Runtime |
| --- | --- |
| `int`, `short`, `byte` | number (32-bit wrapping via `\| 0`, `Math.imul`) |
| `long` | BigInt (64-bit wrapping via `BigInt.asIntN`) |
| `double`, `float` | number (`float` via `Math.fround`) |
| `char` | one-character string |
| `boolean` | boolean |
| `String` | string, or a `String` object where Java would create a new instance (so `==` behaves like Java) |
| `Double` (boxed) | `JDouble` object (prints `2.0`, compares by reference) |
| arrays | JS arrays tagged with their element type (defaults, `Arrays.toString`, `[I@…`) |
| user classes | JS classes (`m_name$arity` methods, `f_name` fields, `$c…` constructors) |

## Verification

- `npm run validate` runs every lesson snippet and every Java solution through this runner and requires output identical to real `javac`/`java` (whose outputs `npm run validate:java` checks against a JDK).
- A differential suite of extra programs (collections order, overflow, exceptions, compile errors, Scanner, generics, lambdas) was compared against `java Main.java` during development.

## Not supported

Streams (`stream()`, `IntStream`, `Collectors`), enums, records, anonymous and local classes, inner (non-static) class instances, reflection, threads, and `try`-with-resources. Using them gives a clear compile message ("… is not supported by the in-browser runner"), and the problem page then offers a self-check fallback.

## Swapping in a real JDK (optional)

The UI only talks to the runner interface, so a remote judge can replace the in-browser compiler without UI changes:

```js
import { registerRunner } from './execution/runners.js';
registerRunner('java', {
  id: 'java',
  executable: true,
  async runTests({ code, signature, tests }) { /* POST to your judge, return { ok, results, compileErrors } */ },
  async runScript({ code, stdin }) { /* return { ok, output, error, compileErrors } */ },
});
```

[Judge0 CE](https://github.com/judge0/judge0) can be self-hosted for this. Keep any such endpoint private.
