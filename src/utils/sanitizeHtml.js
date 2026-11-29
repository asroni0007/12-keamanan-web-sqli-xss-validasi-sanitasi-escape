// Sanitizer dengan allowlist: hanya pasangan tag tanpa atribut berikut yang boleh lolos.
// Cara kerjanya: semua teks di-escape dulu. Pasangan <b>...</b> dan <i>...</i> yang utuh
// dikembalikan ke bentuk HTML. Tag lepas dan tag dengan atribut (misalnya onclick) tetap
// ter-escape. <br> juga dikembalikan. Isi di dalam pasangan sudah ter-escape sejak awal.
const { escapeHtml } = require('./escapeHtml');

const TAG_DIIZINKAN = ['b', 'i'];

function sanitasiHtml(teks) {
  let hasil = escapeHtml(teks);
  for (const tag of TAG_DIIZINKAN) {
    const pola = new RegExp(`&lt;${tag}&gt;([\\s\\S]*?)&lt;/${tag}&gt;`, 'gi');
    hasil = hasil.replace(pola, (cocok, isi) => `<${tag}>${isi}</${tag}>`);
  }
  hasil = hasil.replace(/&lt;br ?\/?&gt;/gi, '<br>');
  return hasil;
}

module.exports = { sanitasiHtml, TAG_DIIZINKAN };
