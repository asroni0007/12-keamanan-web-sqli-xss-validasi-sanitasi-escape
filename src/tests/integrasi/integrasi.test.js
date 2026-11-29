// Tes integrasi: frontend (Fetch) → Express → MySQL → respons JSON.
// Membutuhkan MySQL yang sudah berisi database/schema.sql.
// Jalankan dengan: INTEGRASI_DB=1 npm run test:integrasi
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../../app');
const { pool } = require('../../config/db');

const aktif = process.env.INTEGRASI_DB === '1';
let server;
let base;

test.before(() => new Promise(resolve => {
  if (!aktif) return resolve();
  server = app.listen(0, '127.0.0.1', () => {
    base = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
}));

// Pool MySQL harus ditutup. Jika tidak, proses Node tetap menunggu koneksi
// idle dan tidak pernah selesai.
test.after(async () => {
  if (!aktif) return;
  if (server) {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
  await pool.end();
});

test('GET /api/status menunjukkan database aktif', { skip: !aktif }, async () => {
  const res = await fetch(`${base}/api/status`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.sukses, true);
});

test('GET /api/produk mengembalikan daftar produk dari MySQL', { skip: !aktif }, async () => {
  const res = await fetch(`${base}/api/produk`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.sukses, true);
  assert.ok(body.data.length >= 3);
  assert.ok('kategori' in body.data[0]);
});

test('POST generate-konten dengan produk valid menyimpan hasil ke konten_ai', { skip: !aktif }, async () => {
  const res = await fetch(`${base}/api/ai/generate-konten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ produk_id: 1, gaya: 'ramah', kanal: 'Instagram' })
  });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.sukses, true);
  assert.equal(body.provider, 'mock');
  assert.match(body.hasil, /Judul:/);
});

test('POST generate-konten dengan produk yang tidak ada mengembalikan 404', { skip: !aktif }, async () => {
  const res = await fetch(`${base}/api/ai/generate-konten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ produk_id: 9999, gaya: 'ramah', kanal: 'Instagram' })
  });
  const body = await res.json();
  assert.equal(res.status, 404);
  assert.equal(body.pesan, 'Produk tidak ditemukan.');
});

test('payload SQL pada gaya tersimpan sebagai teks literal di konten_ai', { skip: !aktif }, async () => {
  const payload = "ramah' OR '1'='1";
  const res = await fetch(`${base}/api/ai/generate-konten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ produk_id: 1, gaya: payload, kanal: 'Instagram' })
  });
  assert.equal(res.status, 200);
  const [rows] = await pool.query('SELECT gaya FROM konten_ai WHERE gaya = ? ORDER BY id DESC LIMIT 1', [payload]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].gaya, payload);
});

