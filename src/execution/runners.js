// Execution layer. Each runner exposes the same interface:
//
//   runner.executable            -> boolean
//   runner.runTests({ code, fn, signature, tests, compare, timeoutMs }) -> Promise<Result>
//   runner.runScript({ code, stdin, timeoutMs })                         -> Promise<Result>
//
// Result: { ok, results?, logs?, output?, compileErrors?, error?, timedOut? }
//
// Java is compiled in the browser by src/execution/java (a Java-subset
// compiler with Java semantics) and executed inside a sandboxed worker.

function runInWorker(message, timeoutMs = 4000) {
  return new Promise((resolve) => {
    let worker;
    try {
      worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    } catch (e) {
      resolve({ ok: false, error: `Could not start the code sandbox: ${e.message}`, logs: [], results: [] });
      return;
    }
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({
        ok: false,
        timedOut: true,
        error: `Time limit exceeded (${(timeoutMs / 1000).toFixed(1)} s). Check for an infinite loop or a loop condition that never becomes false.`,
        logs: [],
        results: [],
      });
    }, timeoutMs);
    worker.onmessage = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ ok: false, error: e.message || 'Sandbox error', logs: [], results: [] });
    };
    worker.postMessage(message);
  });
}

export const javaRunner = {
  id: 'java',
  label: 'Java',
  executable: true,
  runTests: ({ code, signature, tests, compare, timeoutMs }) => runInWorker({ mode: 'java-tests', code, signature, tests, compare }, timeoutMs),
  runScript: ({ code, stdin, timeoutMs }) => runInWorker({ mode: 'java-main', code, stdin }, timeoutMs || 5000),
};

export const javascriptRunner = {
  id: 'javascript',
  label: 'JavaScript',
  executable: true,
  runTests: ({ code, fn, tests, compare, timeoutMs }) => runInWorker({ mode: 'tests', code, fn, tests, compare }, timeoutMs),
  runScript: ({ code, timeoutMs }) => runInWorker({ mode: 'script', code }, timeoutMs || 5000),
};

const RUNNERS = { java: javaRunner, javascript: javascriptRunner };

export function getRunner(language) {
  return RUNNERS[language] || javaRunner;
}

/** Replace or add a runner at startup (e.g. a remote JDK judge). */
export function registerRunner(language, runner) {
  RUNNERS[language] = runner;
}

/** Features the in-browser Java compiler does not support produce this marker in their message. */
export const isUnsupportedFeature = (message) => /not supported by the in-browser runner/.test(message || '');
