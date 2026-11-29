// Menyamarkan nilai rahasia (API key dan password database) dari pesan error
// sebelum ditulis ke log. Nilai dibaca saat dipanggil, bukan saat modul dimuat.
const NAMA_RAHASIA = ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'DB_PASSWORD'];

// Pesan umum yang dikirim ke klien. Detail teknis hanya masuk ke log server.
const PESAN_UMUM_500 = 'Terjadi kesalahan pada server. Detail teknis dicatat di log server.';

function redaksiRahasia(teks) {
  let hasil = String(teks ?? '');
  for (const nama of NAMA_RAHASIA) {
    const nilai = process.env[nama];
    if (nilai && nilai.length >= 4) {
      hasil = hasil.split(nilai).join('[DISEMBUNYIKAN]');
    }
  }
  return hasil;
}

module.exports = { redaksiRahasia, PESAN_UMUM_500 };
