import test from 'node:test';
import assert from 'node:assert/strict';
import { readSignup, idOf, toCsv } from '../api/_lib/lista.js';

test('an address is trimmed and lowercased, so the same person counts once', async () => {
  const a = readSignup({ email: '  Ana@Example.com ', nome: ' Ana ', idioma: 'en', video: 'mule' });
  assert.deepEqual(a, { value: { email: 'ana@example.com', idioma: 'en', nome: 'Ana', video: 'mule' }, leave: false });
  assert.equal(await idOf(a.value.email), await idOf(readSignup({ email: 'ANA@example.com' }).value.email));
});

test('name and video can be left out, and a strange video is dropped', () => {
  assert.deepEqual(readSignup({ email: 'a@b.co', idioma: 'pt', video: '<b>' }).value, { email: 'a@b.co', idioma: 'pt' });
});

test('what is not an address is refused', () => {
  for (const email of [undefined, '', 'ana', 'ana@', '@b.co', 'a b@c.co', 'a@b', 'a@b.c', 'a@b.co,c@d.co', '<a@b.co>', 'a@@b.co', 'x'.repeat(250) + '@b.co']) {
    assert.equal(readSignup({ email }).error, 'email', String(email));
  }
  assert.equal(readSignup(null).error, 'email');
});

test('the hidden field marks a bot, and leaving needs a clear yes', () => {
  assert.equal(readSignup({ email: 'a@b.co', site: 'x' }).error, 'spam');
  assert.equal(readSignup({ email: 'a@b.co', sair: true }).leave, true);
  assert.equal(readSignup({ email: 'a@b.co', sair: 'no' }).leave, false);
});

test('the spreadsheet never runs what someone typed as a name', () => {
  const csv = toCsv([{ email: 'a@b.co', nome: '=HYPERLINK("http://x")', idioma: 'en', criadoEm: '2026-12-28' }]);
  assert.equal(csv.split('\r\n')[1], '"a@b.co","\'=HYPERLINK(""http://x"")","en","","2026-12-28"');
});
