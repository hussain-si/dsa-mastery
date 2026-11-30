// Sandbox worker: runs learner code off the main thread. The page terminates
// this worker when it exceeds the time limit, so infinite loops cannot freeze
// the UI. Java is compiled to JavaScript inside the worker and executed here.
import { formatValue, runTestsSync } from './compare.js';
import { runJavaMain, runJavaTests } from './java/index.js';

// Remove network and import capabilities from learner code.
self.fetch = undefined;
self.XMLHttpRequest = undefined;
self.WebSocket = undefined;
self.importScripts = undefined;

self.onmessage = (e) => {
  const msg = e.data;
  try {
    if (msg.mode === 'java-tests') {
      self.postMessage({ type: 'done', ...runJavaTests({ source: msg.code, signature: msg.signature, tests: msg.tests, compare: msg.compare }) });
      return;
    }
    if (msg.mode === 'java-main') {
      self.postMessage({ type: 'done', ...runJavaMain({ source: msg.code, stdin: msg.stdin || '' }) });
      return;
    }
    if (msg.mode === 'tests') {
      self.postMessage({ type: 'done', ...runTestsSync({ code: msg.code, fn: msg.fn, tests: msg.tests, compare: msg.compare }) });
      return;
    }
    if (msg.mode === 'script') {
      const logs = [];
      const c = { log: (...xs) => logs.push(xs.map((x) => (typeof x === 'string' ? x : formatValue(x))).join(' ')) };
      c.info = c.log;
      c.warn = c.log;
      c.error = c.log;
      try {
        // eslint-disable-next-line no-new-func
        new Function('console', `"use strict";\n${msg.code}`)(c);
        self.postMessage({ type: 'done', ok: true, logs });
      } catch (err) {
        self.postMessage({ type: 'done', ok: false, logs, error: `${err.name}: ${err.message}` });
      }
    }
  } catch (err) {
    self.postMessage({ type: 'done', ok: false, error: `The runner failed unexpectedly: ${err.message}`, results: [], logs: [] });
  }
};
