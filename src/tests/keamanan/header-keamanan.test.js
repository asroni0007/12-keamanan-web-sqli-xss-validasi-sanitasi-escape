// Uji header keamanan HTTP pada respons server.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer } = require('../helpers/server-uji');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('X-Content-Type-Options bernilai nosniff', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('X-Frame-Options bernilai DENY agar halaman tidak bisa di-frame', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
});

test('Referrer-Policy membatasi kebocoran alamat asal', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
});

test('header X-Powered-By tidak dikirim', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('respons 404 juga membawa header keamanan', async () => {
  const res = await fetch(server.base + '/tidak-ada');
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});
