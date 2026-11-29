// Uji penanganan error: klien menerima pesan singkat, tanpa stack trace atau detail SQL.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');
const { PESAN_UMUM_500 } = require('../../utils/redaksi');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('JSON yang rusak menghasilkan 400 dalam format JSON yang konsisten', async () => {
  const res = await fetch(server.base + '/api/ai/generate-konten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ produk_id: 1, '
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.sukses, false);
  assert.ok(Array.isArray(body.detail));
  assert.equal(JSON.stringify(body).includes('SyntaxError'), false);
});

test('body lebih dari 100 KB ditolak 413', async () => {
  const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'a'.repeat(200 * 1024), kanal: 'Instagram' });
  assert.equal(res.status, 413);
  assert.equal(res.body.sukses, false);
});

test('error database 500 hanya mengirim pesan umum, tanpa pesan asli', async () => {
  const db = pasangDatabaseTiruan({ gagal: true, produk: [] });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 500);
    assert.deepEqual(res.body.detail, [PESAN_UMUM_500]);
    assert.equal(JSON.stringify(res.body).includes('Koneksi database'), false);
    assert.equal(JSON.stringify(res.body).includes('stack'), false);
  } finally { db.selesai(); }
});
