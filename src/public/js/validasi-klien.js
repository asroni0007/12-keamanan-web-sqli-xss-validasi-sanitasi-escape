// Validasi input di sisi klien. Aturannya sama dengan validators/aiValidator.js.
// Validasi server tetap wajib, karena validasi klien dapat dilewati.
function validasiFormKonten(data) {
  const errors = [];
  const produkId = Number(data.produk_id);
  const gaya = String(data.gaya || '').trim();
  const kanal = String(data.kanal || '').trim();

  if (!Number.isInteger(produkId) || produkId <= 0) {
    errors.push('Pilih produk terlebih dahulu.');
  }
  if (gaya.length < 3) {
    errors.push('Gaya promosi minimal 3 karakter.');
  }
  if (kanal.length < 3) {
    errors.push('Kanal promosi harus diisi.');
  }
  return errors;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { validasiFormKonten };
}
