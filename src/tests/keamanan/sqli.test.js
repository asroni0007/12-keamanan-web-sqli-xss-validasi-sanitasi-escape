// Uji SQL Injection: payload berbahaya harus ditolak atau dikirim sebagai parameter.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];
const PAYLOAD_PRODUK_ID = ['1 OR 1=1', '1; DROP TABLE produk', "1' --", '1e3', '0', '-1', '9999999999', [1], { $gt: 0 }];

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

for (const payload of PAYLOAD_PRODUK_ID) {
  test(`produk_id ${JSON.stringify(payload)} ditolak 400 tanpa menyentuh database`, async () => {
    const db = pasangDatabaseTiruan({ produk });
    try {
      const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: payload, gaya: 'ramah', kanal: 'Instagram' });
      assert.equal(res.status, 400);
      assert.equal(db.panggilan.length, 0, 'database tidak boleh dipanggil');
    } finally { db.selesai(); }
  });
}

test('query pencarian produk memakai placeholder ? dan parameter terpisah', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 200);
    const pilih = db.panggilan.find(p => /FROM produk/i.test(p.sql));
    assert.match(pilih.sql, /WHERE p\.id = \?/);
    assert.deepEqual(pilih.params, [1]);
  } finally { db.selesai(); }
});

test('payload SQL pada gaya dikirim sebagai parameter, bukan digabung ke SQL', async () => {
  const payload = "ramah' OR '1'='1";
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: payload, kanal: 'Instagram' });
    assert.equal(res.status, 200);
    const simpan = db.panggilan.find(p => /INSERT INTO konten_ai/i.test(p.sql));
    assert.ok(simpan, 'INSERT harus dijalankan');
    assert.ok(!simpan.sql.includes(payload), 'payload tidak boleh ada di teks SQL');
    assert.ok(simpan.params.includes(payload), 'payload harus ada sebagai parameter');
  } finally { db.selesai(); }
});

test('payload SQL pada kanal tidak mengubah struktur query', async () => {
  const payload = "Instagram'; DROP TABLE konten_ai;--";
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'ramah', kanal: payload });
    assert.equal(res.status, 200);
    for (const p of db.panggilan) {
      assert.ok(!p.sql.includes('DROP TABLE'), 'tidak ada DROP dalam SQL apa pun');
    }
  } finally { db.selesai(); }
});
