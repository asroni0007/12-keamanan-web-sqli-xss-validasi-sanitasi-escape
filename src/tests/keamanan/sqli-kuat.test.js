// CONTOH KUAT: payload ditolak 400, detail error ada, dan database tiruan tidak dipanggil.
// Uji mutasi: buat validator menerima semua produk_id di src/validators/aiValidator.js.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('KUAT - payload ditolak 400 dengan daftar detail', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1 OR 1=1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 400);
    assert.ok(Array.isArray(res.body.detail));
  } finally { db.selesai(); }
});

test('KUAT - database tiruan tidak dipanggil untuk payload', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1 OR 1=1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(db.panggilan.length, 0);
  } finally { db.selesai(); }
});

test('KUAT - id valid memakai placeholder ? tanpa menggabung nilai', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 200);
    assert.match(db.panggilan[0].sql, /\?/);
    assert.equal(db.panggilan[0].sql.includes('1 OR'), false);
  } finally { db.selesai(); }
});
