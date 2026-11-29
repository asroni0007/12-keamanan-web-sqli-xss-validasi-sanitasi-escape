const test = require('node:test');
const assert = require('node:assert/strict');
const { periksaBentukRespons } = require('../helpers/bentuk-respons');

test('respons sukses 200 dengan sukses true dan pesan sesuai', () => {
  assert.deepEqual(periksaBentukRespons({ sukses: true, pesan: 'OK', data: [] }, 200), []);
});

test('respons 2xx dengan sukses false dianggap salah', () => {
  const salah = periksaBentukRespons({ sukses: false, pesan: 'OK' }, 200);
  assert.match(salah.join(' '), /sukses harus true/);
});

test('respons 400 tanpa array detail dianggap salah', () => {
  const salah = periksaBentukRespons({ sukses: false, pesan: 'Input belum valid.' }, 400);
  assert.match(salah.join(' '), /detail harus berupa array/);
});

test('body yang bukan objek ditolak', () => {
  assert.deepEqual(periksaBentukRespons(null, 500), ['body harus berupa objek JSON']);
});
