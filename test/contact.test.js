import test from 'node:test';
import assert from 'node:assert/strict';
import { handleContact } from '../lib/contact.js';

const headers = { origin: 'https://example.org', host: 'example.org', 'content-type': 'application/json' };
const body = { id: crypto.randomUUID(), name: ' Test ', email: 'visitor@example.org', message: 'Hello!' };
function run(overrides, save) {
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(data) {
    assert.equal(data.saved, this.code === 200);
    return this.code;
  }};
  return handleContact({ method: 'POST', headers, body, ...overrides }, res, save);
}
test('private storage and stable retry key', async () => {
  const calls = [];
  const save = (...args) => calls.push(args);
  assert.equal(await run({}, save), 200);
  assert.equal(await run({}, save), 200);
  assert.equal(calls[0][0], calls[1][0]);
  assert.equal(JSON.parse(calls[0][1]).name, 'Test');
  assert.equal(calls[0][2].access, 'private');
});
test('rejects invalid requests and reports storage failures', async () => {
  assert.equal(await run({ method: 'GET' }), 405);
  assert.equal(await run({ headers: {...headers, origin: 'https://other.org'} }), 403);
  assert.equal(await run({ body: {...body, email: 'bad'} }), 400);
  assert.equal(await run({ body: {...body, message: ' '} }), 400);
  assert.equal(await run({ body: {...body, message: 'x'.repeat(21000)} }), 413);
  assert.equal(await run({}, async () => { throw Error(); }), 503);
});
