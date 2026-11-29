// CONTOH TES KUAT untuk latihan: tes ini memeriksa nilai spesifik dan akan GAGAL jika pengamanan dihapus.
// Cara uji mutasi: ubah escapeHtml agar tidak meng-escape, lalu jalankan
//   node --test tests/keamanan/contoh-kuat.test.js
// Tes XSS harus gagal. Setelah itu kembalikan kodenya.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

// KUAT 1: cek hasil escape yang tepat dan pastikan tag mentah tidak ada.
test('KUAT - XSS: <script> di judul menjadi teks yang di-escape', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=${encodeURIComponent('<script>alert(1)</script>')}`);
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'hasil escape harus ada');
  assert.equal(html.includes('<script>'), false, 'tag script mentah tidak boleh ada');
});

// KUAT 2: cek nilai header yang tepat, bukan hanya keberadaannya.
test('KUAT - Header: nilai nosniff, DENY, dan CSP yang membatasi skrip', async () => {
  const res = await fetch(`${server.base}/`);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
});

// KUAT 3: payload ditolak 400 DAN database tiruan tidak pernah dipanggil.
test('KUAT - SQLi: payload ditolak 400 tanpa menyentuh database', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: '1 OR 1=1', gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 400);
    assert.ok(Array.isArray(res.body.detail), 'respons harus berisi daftar detail error');
    assert.equal(db.panggilan.length, 0, 'database tidak boleh dipanggil');
  } finally { db.selesai(); }
});
