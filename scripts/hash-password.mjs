// Prints the environment variables for a fixed email + password login.
//
//   npm run hash-password -- you@example.com
//
// Type the password when asked (it is not shown). Put the printed lines in
// .env.local and/or Vercel -> Settings -> Environment Variables, then restart
// or redeploy. Only a salted hash is printed; the password itself is never
// written anywhere.
import { webcrypto } from 'node:crypto';
import readline from 'node:readline';
import { hashPassword, verifyPassword } from '../src/lib/password.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ask(question, hidden) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
    if (hidden && process.stdin.isTTY) {
      rl._writeToOutput = (s) => {
        if (s.startsWith(question)) process.stdout.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden && process.stdin.isTTY) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

let email = (process.argv[2] || '').trim().toLowerCase();
if (!email) email = (await ask('Email: ')).trim().toLowerCase();
if (!EMAIL_RE.test(email)) {
  console.error('That is not a valid email address.');
  process.exit(1);
}

const password = await ask('Password (8+ characters, not shown): ', true);
if (password.length < 8) {
  console.error('Use at least 8 characters.');
  process.exit(1);
}
if (process.stdin.isTTY) {
  const again = await ask('Repeat the password: ', true);
  if (again !== password) {
    console.error('The passwords do not match.');
    process.exit(1);
  }
}

const hash = await hashPassword(password);
if (!(await verifyPassword(password, hash))) {
  console.error('Internal error: the hash did not verify.');
  process.exit(1);
}

console.log('\nAdd these lines to .env.local and/or Vercel Environment Variables:\n');
console.log(`VITE_LOGIN_EMAIL=${email}`);
console.log(`VITE_LOGIN_PASSWORD_HASH=${hash}`);
console.log('\nOptional: VITE_LOGIN_NAME=<name shown in the app>');
