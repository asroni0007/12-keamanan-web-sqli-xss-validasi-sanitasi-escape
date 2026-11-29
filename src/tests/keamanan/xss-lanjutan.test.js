// Uji XSS yang dipantulkan (reflected) lewat halaman /pratinjau, dan contoh DOM-based pada demo.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { jalankanServer } = require('../helpers/server-uji');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('judul berisi <script> dipantulkan sebagai teks yang di-escape', async () => {
  const payload = encodeURIComponent('<script>alert(1)</script>');
  const res = await fetch(`${server.base}/pratinjau?judul=${payload}`);
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test('deskripsi berisi tag img onerror tidak lolos, sedangkan <b> tetap berfungsi', async () => {
  const payload = encodeURIComponent('<b>tebal</b><img src=x onerror=alert(1)>');
  const res = await fetch(`${server.base}/pratinjau?deskripsi=${payload}`);
  const html = await res.text();
  assert.match(html, /<b>tebal<\/b>/);
  assert.equal(html.includes('<img'), false);
});

test('halaman pratinjau tetap membawa Content-Security-Policy dan tipe HTML', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=uji`);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
});

test('parameter berulang (array) tidak menyebabkan error', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=a&judul=b`);
  assert.equal(res.status, 200);
});

test('judul dipotong maksimal 200 karakter', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=${'a'.repeat(500)}`);
  const html = await res.text();
  assert.equal(html.includes('a'.repeat(200)), true);
  assert.equal(html.includes('a'.repeat(201)), false);
});

// Demo ada di tingkat paket (../../../demo-opsional), bukan di dalam src.
const DEMO = path.join(__dirname, '../../../demo-opsional/index.html');

test('demo DOM-based membaca location.hash dan memakai textContent, bukan innerHTML', { skip: fs.existsSync(DEMO) ? false : 'demo tidak ditemukan; jalankan dari paket lengkap' }, () => {
  const html = fs.readFileSync(DEMO, 'utf8');
  assert.match(html, /location\.hash/);
  assert.match(html, /textContent/);
  assert.equal(/\.innerHTML\s*\+?=/.test(html), false);
});
