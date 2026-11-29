// Uji sanitizer HTML dengan allowlist (b, i, br). Semua tag lain dan atribut di-escape.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitasiHtml } = require('../../utils/sanitizeHtml');

test('tag yang diizinkan (b, i, br) tetap menjadi HTML', () => {
  assert.equal(sanitasiHtml('<b>tebal</b> dan <i>miring</i><br>'), '<b>tebal</b> dan <i>miring</i><br>');
});

test('tag br dengan penutup garis miring juga diterima sebagai <br>', () => {
  assert.equal(sanitasiHtml('baris<br/>baru<BR />lagi'), 'baris<br>baru<br>lagi');
});

test('tag dengan atribut (onclick) tidak lolos: pembuka dan penutupnya sama-sama di-escape', () => {
  assert.equal(sanitasiHtml('<b onclick="x">a</b>'), '&lt;b onclick=&quot;x&quot;&gt;a&lt;/b&gt;');
});

test('penutup lepas tanpa pembuka tidak lolos', () => {
  assert.equal(sanitasiHtml('a</b>c'), 'a&lt;/b&gt;c');
});

test('pasangan <i> yang utuh dengan teks di dalamnya tetap berfungsi', () => {
  assert.equal(sanitasiHtml('<i>miring <b>tebal</b></i>'), '<i>miring <b>tebal</b></i>');
});

test('tag script tidak lolos walaupun ditulis dengan huruf besar', () => {
  assert.equal(sanitasiHtml('<SCRIPT>alert(1)</SCRIPT>'), '&lt;SCRIPT&gt;alert(1)&lt;/SCRIPT&gt;');
});
