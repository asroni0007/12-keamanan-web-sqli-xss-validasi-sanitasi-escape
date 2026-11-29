// CONTOH KUAT: memakai nilai rahasia unik dan memeriksanya di respons dan di hasil redaksi.
// Uji mutasi: ubah redaksiRahasia agar mengembalikan teks asli di src/utils/redaksi.js.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');
const { redaksiRahasia } = require('../../utils/redaksi');

const KUNCI_UJI = 'KUNCI_UJI_UNIK_98765';
const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];

let server;
const simpanKunci = process.env.GEMINI_API_KEY;
test.before(async () => { server = await jalankanServer(); process.env.GEMINI_API_KEY = KUNCI_UJI; });
test.after(async () => {
  await server.tutup();
  if (simpanKunci === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = simpanKunci;
});

test('KUAT - respons sukses tidak memuat nilai API key', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 200);
    assert.equal(JSON.stringify(res.body).includes(KUNCI_UJI), false);
  } finally { db.selesai(); }
});

test('KUAT - redaksiRahasia menyamarkan nilai API key yang sebenarnya', () => {
  const hasil = redaksiRahasia(`gagal memanggil layanan dengan kunci ${KUNCI_UJI}`);
  assert.equal(hasil.includes(KUNCI_UJI), false);
  assert.ok(hasil.includes('[DISEMBUNYIKAN]'));
});
