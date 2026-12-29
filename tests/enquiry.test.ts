// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import worker from '../worker/index.ts';

const mail: any[] = [];
let answer = 200;
const server = createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => { mail.push(JSON.parse(b)); r.statusCode = answer; r.end('{}'); }); });
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
server.unref();
const env: any = {
  ASSETS: { fetch: async () => new Response('page') },
  RESEND_API_KEY: 'test', ENQUIRY_TO: 'to@example.com', ENQUIRY_FROM: 'from@example.com',
  RESEND_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
};
const good = { name: 'Sam', reply: '020 7946 0000', postcode: 'e8 1aa', work: 'extensions', message: 'Side return.' };
const send = (fields: Record<string, string>, files: File[] = [], o: { env?: any; headers?: Record<string, string> } = {}) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  files.forEach((x) => f.append('files', x));
  return worker.fetch(new Request('https://site.test/api/enquiry', { method: 'POST', body: f, headers: { accept: 'application/json', ...o.headers } }), { ...env, ...o.env });
};
const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0])], 'my kitchen.png');

test('a complete enquiry is emailed, with its files', async () => {
  mail.length = 0;
  const r = await send(good, [png]);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true });
  assert.equal(mail.length, 1);
  assert.equal(mail[0].subject, 'Enquiry: Extension, E8 1AA');
  assert.equal(mail[0].attachments[0].filename, '1-my kitchen.png');
  assert.equal(mail[0].reply_to, undefined);
});
test('an email address becomes the reply address', async () => {
  mail.length = 0;
  await send({ ...good, reply: 'sam@example.com' });
  assert.equal(mail[0].reply_to, 'sam@example.com');
});
test('missing and wrong fields are named, and nothing is sent', async () => {
  mail.length = 0;
  const r = await send({ ...good, name: '', reply: '12', postcode: 'Paris', work: 'constructor', message: ' ' });
  assert.equal(r.status, 400);
  assert.deepEqual(Object.keys((await r.json()).errors).sort(), ['message', 'name', 'postcode', 'reply', 'work']);
  assert.equal(mail.length, 0);
});
test('a program with an image name is refused', async () => {
  const r = await send(good, [new File(['MZ not a picture'], 'photo.jpg')]);
  assert.equal(r.status, 400);
  assert.match((await r.json()).errors.files, /photo\.jpg is not/);
});
test('too many files, and too much data', async () => {
  assert.match((await (await send(good, Array(6).fill(png))).json()).errors.files, /5 files/);
  assert.equal((await send(good, [], { headers: { 'content-length': '99999999' } })).status, 413);
});
test('never claims success when the email service refuses, is down, or is not set up', async () => {
  answer = 500;
  const a = await send(good); answer = 200;
  const b = await send(good, [], { env: { RESEND_URL: 'http://127.0.0.1:1' } });
  const c = await send(good, [], { env: { RESEND_API_KEY: undefined } });
  assert.deepEqual([a.status, b.status, c.status], [502, 502, 503]);
  for (const r of [a, b, c]) { const j = await r.json(); assert.equal(j.ok, undefined); assert.match(j.message, /was not sent/); }
});
test('spam trap, other sites and rate limit are refused', async () => {
  mail.length = 0;
  assert.equal((await send({ ...good, fax_number: '1' })).status, 400);
  assert.equal((await send(good, [], { headers: { origin: 'https://other.test' } })).status, 403);
  assert.equal((await send(good, [], { env: { RATE: { limit: async () => ({ success: false }) } } })).status, 429);
  assert.equal(mail.length, 0);
});
test('works without JavaScript', async () => {
  const ok = await send(good, [], { headers: { accept: 'text/html' } });
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get('location'), '/contact/sent/');
  const bad = await send({ ...good, name: '' }, [], { headers: { accept: 'text/html' } });
  assert.match(await bad.text(), /Enter your name/);
});
