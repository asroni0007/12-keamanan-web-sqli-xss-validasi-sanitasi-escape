// CONTOH LEMAH: header hanya dicek keberadaannya, nilainya tidak diperiksa.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer } = require('../helpers/server-uji');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('LEMAH - objek header respons ada', async () => {
  const res = await fetch(server.base + '/');
  assert.ok(res.headers);
});

test('LEMAH - X-Content-Type-Options ada (nilai tidak dicek)', async () => {
  const res = await fetch(server.base + '/');
  assert.notEqual(res.headers.get('x-content-type-options'), null);
});
