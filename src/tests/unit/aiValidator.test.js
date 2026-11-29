const test = require('node:test');
const assert = require('node:assert/strict');
const { validasiPermintaanKontenAI } = require('../../validators/aiValidator');

test('input lengkap dan valid tidak menghasilkan error', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 1, gaya: 'ramah', kanal: 'Instagram' });
  assert.deepEqual(errors, []);
});

test('produk_id nol ditolak', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 0, gaya: 'ramah', kanal: 'Instagram' });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /produk_id/);
});

test('produk_id berupa teks ditolak', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 'abc', gaya: 'ramah', kanal: 'Instagram' });
  assert.match(errors.join(' '), /produk_id/);
});

test('gaya kurang dari 3 karakter ditolak setelah spasi dihapus', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 1, gaya: '  ab  ', kanal: 'Instagram' });
  assert.match(errors.join(' '), /gaya/);
});

test('kanal kosong ditolak', () => {
  const errors = validasiPermintaanKontenAI({ produk_id: 1, gaya: 'ramah', kanal: '' });
  assert.match(errors.join(' '), /kanal/);
});

test('body kosong menghasilkan tiga error', () => {
  const errors = validasiPermintaanKontenAI({});
  assert.equal(errors.length, 3);
});
