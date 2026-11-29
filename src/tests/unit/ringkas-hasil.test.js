const test = require('node:test');
const assert = require('node:assert/strict');
const { ringkasTap, buatMarkdown } = require('../../scripts/ringkas-hasil');

const contohTap = [
  'TAP version 13',
  '# Subtest: tests/unit/contoh.test.js',
  '    ok 1 - tes pertama',
  '    not ok 2 - tes kedua',
  '    ok 3 - tes ketiga # SKIP integrasi',
  'ok 1 - tests/unit/contoh.test.js',
  '1..1'
].join('\n');

test('ringkasTap menghitung lulus, gagal, dan dilewati dari keluaran TAP', () => {
  const r = ringkasTap(contohTap);
  assert.equal(r.lulus, 1);
  assert.equal(r.gagal, 1);
  assert.equal(r.dilewati, 1);
  assert.equal(r.hasil.length, 3);
});

test('buatMarkdown menghasilkan tabel dengan judul dan ringkasan', () => {
  const md = buatMarkdown(ringkasTap(contohTap));
  assert.match(md, /# Hasil Pengujian/);
  assert.match(md, /1 lulus, 1 gagal, 1 dilewati dari 3 tes/);
  assert.match(md, /\| 2 \| tes kedua \| Gagal \|/);
});
