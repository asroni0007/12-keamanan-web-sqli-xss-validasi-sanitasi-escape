// Integrasi frontend → backend → database dengan database tiruan.
// Berjalan tanpa MySQL. Tes ke MySQL sungguhan ada di integrasi.test.js.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];
let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('alur POST: baca produk, buat konten, lalu simpan ke konten_ai', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: '  ramah  ', kanal: 'Instagram' });
    assert.equal(res.status, 200);
    assert.equal(db.panggilan.length, 2, 'SELECT lalu INSERT');
    assert.match(db.panggilan[0].sql, /FROM produk/i);
    assert.deepEqual(db.panggilan[0].params, [1]);
    assert.match(db.panggilan[1].sql, /INSERT INTO konten_ai/i);
    assert.deepEqual(db.panggilan[1].params.slice(0, 2), [1, 'ramah'], 'gaya sudah di-trim');
    assert.equal(db.panggilan[1].params[3], 'mock');
    assert.equal(db.panggilan[1].params[2], res.body.hasil, 'hasil yang disimpan sama dengan yang dikirim ke klien');
    assert.match(res.body.hasil, /Brownies Mini Cokelat/);
  } finally { db.selesai(); }
});

test('jika database gagal saat membaca, konten tidak disimpan', async () => {
  const db = pasangDatabaseTiruan({ gagal: true });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 500);
    assert.equal(db.panggilan.length, 1, 'hanya SELECT yang dicoba');
    assert.ok(!db.panggilan.some(p => /INSERT/i.test(p.sql)));
  } finally { db.selesai(); }
});
