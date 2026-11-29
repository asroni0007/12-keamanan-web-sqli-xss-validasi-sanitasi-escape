// Membersihkan teks sebelum dipakai: karakter kontrol diganti spasi,
// spasi berlebih dirapikan, dan spasi di ujung dihapus.
function sanitasiTeks(nilai) {
  return String(nilai ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = { sanitasiTeks };
