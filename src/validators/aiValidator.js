const { sanitasiTeks } = require('../utils/sanitasi');

// produk_id harus bilangan bulat positif tanpa tanda, tidak lebih dari 9 digit
// (sesuai tipe INT di MySQL). Teks seperti "1 OR 1=1" atau "1e3" langsung ditolak.
const POLA_PRODUK_ID_TEKS = /^[1-9]\d{0,8}$/;
const BATAS_MAKS_PRODUK_ID = 999999999;
const POLA_TANDA_HTML = /[<>]/;

function periksaProdukId(nilai) {
  if (typeof nilai === 'number') {
    return Number.isInteger(nilai) && nilai > 0 && nilai <= BATAS_MAKS_PRODUK_ID;
  }
  if (typeof nilai === 'string') {
    return POLA_PRODUK_ID_TEKS.test(nilai.trim());
  }
  return false; // array, objek, boolean, null: semuanya ditolak
}

function periksaTeks(nilaiMentah, nama, minimal, maksimal, errors, pesanMinimal) {
  if (typeof nilaiMentah !== 'string') {
    errors.push(pesanMinimal);
    return;
  }
  const teks = sanitasiTeks(nilaiMentah);
  if (teks.length < minimal) {
    errors.push(pesanMinimal);
  } else if (teks.length > maksimal) {
    errors.push(`${nama} maksimal ${maksimal} karakter.`);
  } else if (POLA_TANDA_HTML.test(teks)) {
    errors.push(`${nama} tidak boleh mengandung tanda < atau >.`);
  }
}

function validasiPermintaanKontenAI(body) {
  const data = body && typeof body === 'object' ? body : {};
  const errors = [];

  if (!periksaProdukId(data.produk_id)) {
    errors.push('produk_id harus berupa angka positif.');
  }
  periksaTeks(data.gaya, 'gaya promosi', 3, 50, errors,
    'gaya promosi minimal 3 karakter, contoh: ramah, profesional, lucu.');
  periksaTeks(data.kanal, 'kanal promosi', 3, 50, errors,
    'kanal promosi harus diisi, contoh: Instagram, WhatsApp, marketplace.');

  return errors;
}

// Hanya dipanggil setelah validasi lolos. Nilai dibersihkan sebelum dipakai.
function normalisasiPermintaanKontenAI(body) {
  return {
    produkId: Number(body.produk_id),
    gaya: sanitasiTeks(body.gaya),
    kanal: sanitasiTeks(body.kanal)
  };
}

module.exports = { validasiPermintaanKontenAI, normalisasiPermintaanKontenAI };
