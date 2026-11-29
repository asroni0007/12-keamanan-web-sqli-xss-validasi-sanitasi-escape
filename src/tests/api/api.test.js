// Tes API tanpa database: hanya memeriksa status HTTP dan bentuk JSON
// pada jalur yang berhenti sebelum menyentuh MySQL.
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../../app');

let server;
let base;

test.before(() => new Promise(resolve => {
  server = app.listen(0, '127.0.0.1', () => {
    base = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
}));

test.after(() => new Promise(resolve => server.close(resolve)));

test('POST /api/ai/generate-konten tanpa body valid mengembalikan 400 dan detail', async () => {
  const res = await fetch(`${base}/api/ai/generate-konten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.equal(body.sukses, false);
  assert.equal(body.pesan, 'Input belum valid.');
  assert.ok(Array.isArray(body.detail));
  assert.equal(body.detail.length, 3);
});

test('endpoint yang tidak ada mengembalikan 404 dalam format JSON', async () => {
  const res = await fetch(`${base}/api/tidak-ada`);
  const body = await res.json();
  assert.equal(res.status, 404);
  assert.deepEqual(body, { sukses: false, pesan: 'Endpoint tidak ditemukan.' });
});

test('metode GET pada endpoint generate tidak tersedia (404)', async () => {
  const res = await fetch(`${base}/api/ai/generate-konten`);
  assert.equal(res.status, 404);
});
