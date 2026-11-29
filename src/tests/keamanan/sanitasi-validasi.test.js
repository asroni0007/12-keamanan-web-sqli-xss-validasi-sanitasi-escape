// Uji validasi server-side dan sanitasi teks.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { validasiPermintaanKontenAI, normalisasiPermintaanKontenAI } = require('../../validators/aiValidator');
const { sanitasiTeks } = require('../../utils/sanitasi');

test('sanitasiTeks membuang karakter kontrol dan merapikan spasi', () => {
  assert.equal(sanitasiTeks('  halo\u0000   dunia\n\tbaru  '), 'halo dunia baru');
});

test('sanitasiTeks menerima nilai kosong atau bukan teks tanpa error', () => {
  assert.equal(sanitasiTeks(undefined), '');
  assert.equal(sanitasiTeks(null), '');
  assert.equal(sanitasiTeks(12), '12');
});

test('gaya di atas 50 karakter ditolak', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 1, gaya: 'a'.repeat(51), kanal: 'Instagram' });
  assert.ok(errors.some(e => /maksimal 50 karakter/.test(e)));
});

test('gaya berupa array ditolak walaupun isinya teks valid', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 1, gaya: ['ramah'], kanal: 'Instagram' });
  assert.ok(errors.some(e => /gaya promosi minimal 3/.test(e)));
});

test('produk_id berupa string angka dengan spasi diterima', () => {
  assert.deepEqual(validasiPermintaanKontenAI({ produk_id: ' 12 ', gaya: 'ramah', kanal: 'Instagram' }), []);
});

test('produk_id di atas 9 digit ditolak agar tidak melewati tipe INT', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 1234567890, gaya: 'ramah', kanal: 'Instagram' });
  assert.ok(errors.some(e => /produk_id/.test(e)));
});

test('normalisasi membersihkan gaya dan kanal sebelum dipakai', () => {
  const hasil = normalisasiPermintaanKontenAI({ produk_id: '7', gaya: '  ramah\u0007  ', kanal: ' Instagram ' });
  assert.deepEqual(hasil, { produkId: 7, gaya: 'ramah', kanal: 'Instagram' });
});
