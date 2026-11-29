// CONTOH KUAT: memeriksa hasil escape yang tepat dan tidak adanya tag mentah.
// Uji mutasi: buat escapeHtml hanya mengembalikan String(teks) di src/utils/escapeHtml.js.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer } = require('../helpers/server-uji');
const { escapeHtml } = require('../../utils/escapeHtml');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

test('KUAT - escapeHtml mengubah < menjadi &lt;', () => {
  assert.equal(escapeHtml('<'), '&lt;');
});

test('KUAT - judul berisi script menjadi teks yang di-escape', async () => {
  const res = await fetch(`${server.base}/pratinjau?judul=${encodeURIComponent('<script>alert(1)</script>')}`);
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'hasil escape harus ada');
  assert.equal(html.includes('<script>'), false, 'tag script mentah tidak boleh ada');
});
