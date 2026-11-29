// CONTOH KUAT: nilai header dicek tepat. Tes gagal jika nilainya diubah atau header dihapus.
// Uji mutasi: ubah 'nosniff' menjadi nilai lain di src/middleware/keamananHeader.js.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer } = require('../helpers/server-uji');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('KUAT - X-Content-Type-Options bernilai nosniff', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('KUAT - X-Frame-Options bernilai DENY', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
});

test('KUAT - Referrer-Policy bernilai no-referrer', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
});

test('KUAT - X-Powered-By tidak dikirim', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('x-powered-by'), null);
});
