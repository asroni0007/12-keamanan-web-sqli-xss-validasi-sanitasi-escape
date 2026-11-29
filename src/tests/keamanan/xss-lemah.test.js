// CONTOH LEMAH: hanya memeriksa status dan panjang respons. Script berbahaya tetap bisa lolos.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer } = require('../helpers/server-uji');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('LEMAH - judul berisi script, cukup status 200', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=${encodeURIComponent('<script>alert(1)</script>')}`);
  assert.equal(res.status, 200);
});

test('LEMAH - respons tidak kosong', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=${encodeURIComponent('<script>alert(1)</script>')}`);
  assert.ok((await res.text()).length > 0);
});
