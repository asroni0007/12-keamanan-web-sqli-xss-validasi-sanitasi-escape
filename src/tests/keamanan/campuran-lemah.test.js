// CONTOH TES LEMAH untuk latihan: tes ini tetap LULUS walaupun pengamanannya dihapus.
// Tujuan: mahasiswa melihat mengapa tes seperti ini tidak membuktikan apa-apa.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

// LEMAH 1: hanya cek status. Status 200 tidak berarti script sudah di-escape.
test('LEMAH - XSS: judul berisi script, cukup status 200', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=${encodeURIComponent('<script>alert(1)</script>')}`);
  assert.equal(res.status, 200);
});

// LEMAH 2: objek headers selalu ada, sehingga pengecekan ini selalu benar.
test('LEMAH - Header: respons punya headers', async () => {
  const res = await fetch(`${server.base}/`);
  assert.ok(res.headers);
});

// LEMAH 3: status 400 bisa datang dari alasan lain (misalnya body kosong).
// Database juga tidak diperiksa, sehingga tidak diketahui apakah payload sempat menyentuh query.
test('LEMAH - SQLi: payload dibalas 400', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1 OR 1=1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 400);
  } finally { db.selesai(); }
});
