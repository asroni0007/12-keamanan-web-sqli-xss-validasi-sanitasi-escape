// CONTOH LEMAH: hanya status 400. Tidak diketahui apakah payload menyentuh database.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('LEMAH - payload produk_id dibalas 400', async () => {
  const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1 OR 1=1', gaya: 'ramah', kanal: 'Instagram' });
  assert.equal(res.status, 400);
});
