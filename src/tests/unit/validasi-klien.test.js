const test = require('node:test');
const assert = require('node:assert/strict');
const { validasiFormKonten } = require('../../public/js/validasi-klien');

test('form lengkap menghasilkan daftar error kosong', () => {
  assert.deepEqual(validasiFormKonten({ produk_id: '1', gaya: 'ramah', kanal: 'Instagram' }), []);
});

test('produk belum dipilih (nol) ditolak dengan pesan yang jelas', () => {
  const errors = validasiFormKonten({ produk_id: '0', gaya: 'ramah', kanal: 'Instagram' });
  assert.deepEqual(errors, ['Pilih produk terlebih dahulu.']);
});

test('gaya dengan spasi saja dianggap kosong', () => {
  const errors = validasiFormKonten({ produk_id: '1', gaya: '   ', kanal: 'Instagram' });
  assert.deepEqual(errors, ['Gaya promosi minimal 3 karakter.']);
});

test('form kosong menghasilkan tiga error', () => {
  assert.equal(validasiFormKonten({}).length, 3);
});
