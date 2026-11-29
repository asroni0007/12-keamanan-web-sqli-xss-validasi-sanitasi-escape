// Memeriksa status HTTP dan bentuk JSON setiap jalur utama, dengan database tiruan.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');
const { periksaBentukRespons } = require('../helpers/bentuk-respons');

const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];
let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('GET / mengembalikan halaman HTML dengan formulir generate konten', async () => {
  const res = await fetch(server.base + '/');
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(html, /id="form-ai"/);
});

test('GET /api/produk berhasil 200 dengan data array', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await fetch(server.base + '/api/produk');
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(periksaBentukRespons(body, 200), []);
    assert.equal(body.data.length, 1);
    assert.ok('kategori' in body.data[0]);
  } finally { db.selesai(); }
});

test('GET /api/produk saat database gagal mengembalikan 500 JSON', async () => {
  const db = pasangDatabaseTiruan({ gagal: true });
  try {
    const res = await fetch(server.base + '/api/produk');
    const body = await res.json();
    assert.equal(res.status, 500);
    assert.deepEqual(periksaBentukRespons(body, 500), []);
  } finally { db.selesai(); }
});

test('POST generate-konten tanpa input mengembalikan 400 dengan detail', async () => {
  const res = await kirimJson(server.base, '/api/ai/generate-konten', {});
  assert.equal(res.status, 400);
  assert.deepEqual(periksaBentukRespons(res.body, 400), []);
  assert.equal(res.body.detail.length, 3);
});

test('endpoint yang tidak ada mengembalikan 404 JSON', async () => {
  const res = await fetch(server.base + '/api/tidak-ada');
  const body = await res.json();
  assert.equal(res.status, 404);
  assert.deepEqual(periksaBentukRespons(body, 404), []);
});

test('GET pada endpoint POST generate-konten tidak didukung (404)', async () => {
  const res = await fetch(server.base + '/api/ai/generate-konten');
  assert.equal(res.status, 404);
});
