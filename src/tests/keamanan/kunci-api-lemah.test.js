// CONTOH LEMAH: hanya mencari pola "AIza" secara umum. Nilai rahasia yang sebenarnya tidak diuji.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('LEMAH - respons tidak mengandung pola AIza', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(JSON.stringify(res.body).includes('AIza'), false);
  } finally { db.selesai(); }
});
