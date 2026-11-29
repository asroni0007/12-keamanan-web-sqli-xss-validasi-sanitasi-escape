// Uji Cross-Site Scripting: tanda HTML ditolak di server, dan frontend tidak menyisipkan HTML mentah.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { escapeHtml } = require('../../utils/escapeHtml');
const { KEBIJAKAN_CSP } = require('../../middleware/keamananHeader');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('gaya berisi tag <script> ditolak 400', async () => {
  const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: '<script>alert(1)</script>', kanal: 'Instagram' });
  assert.equal(res.status, 400);
  assert.ok(res.body.detail.some(d => /< atau >/.test(d)));
});

test('kanal berisi atribut onerror ditolak 400', async () => {
  const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'ramah', kanal: '<img src=x onerror=alert(1)>' });
  assert.equal(res.status, 400);
});

test('escapeHtml mengubah lima karakter berbahaya menjadi entitas', () => {
  assert.equal(escapeHtml(`<b>"x"&'y'</b>`), '&lt;b&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/b&gt;');
});

test('escapeHtml membuat teks aman: tidak ada < atau > yang tersisa', () => {
  const hasil = escapeHtml('<img src=x onerror=alert(1)>');
  assert.equal(hasil.includes('<'), false);
  assert.equal(hasil.includes('>'), false);
});

test('public/app.js tidak menugaskan innerHTML dengan data dari server', () => {
  const sumber = fs.readFileSync(path.join(__dirname, '../../public/app.js'), 'utf8');
  assert.equal(/\.innerHTML\s*\+?=/.test(sumber), false);
  assert.match(sumber, /option\.textContent/);
});

test('index.html tidak memuat skrip inline (semua skrip dari file eksternal)', () => {
  const html = fs.readFileSync(path.join(__dirname, '../../public/index.html'), 'utf8');
  assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), false);
});

test('respons halaman utama membawa Content-Security-Policy yang membatasi skrip', async () => {
  const res = await fetch(server.base + '/');
  assert.equal(res.headers.get('content-security-policy'), KEBIJAKAN_CSP);
  assert.match(KEBIJAKAN_CSP, /script-src 'self'/);
});
