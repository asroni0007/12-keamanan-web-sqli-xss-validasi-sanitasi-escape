const { escapeHtml } = require('../utils/escapeHtml');
const { sanitasiHtml } = require('../utils/sanitizeHtml');
const { sanitasiTeks } = require('../utils/sanitasi');

// Contoh reflected XSS yang diperbaiki. Parameter dari URL dipantulkan ke halaman HTML.
// judul dianggap teks biasa (di-escape). deskripsi boleh memuat tag terbatas (lewat sanitizer allowlist).
const BATAS_JUDUL = 200;
const BATAS_DESKRIPSI = 1000;

function pratinjauKonten(req, res) {
  const judulMentah = typeof req.query.judul === 'string' ? req.query.judul : '';
  const deskripsiMentah = typeof req.query.deskripsi === 'string' ? req.query.deskripsi : '';

  const judul = sanitasiTeks(judulMentah).slice(0, BATAS_JUDUL);
  const deskripsi = deskripsiMentah.slice(0, BATAS_DESKRIPSI);

  const html = `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Pratinjau</title></head>
<body>
<h1>${escapeHtml(judul || 'Tanpa judul')}</h1>
<p>${sanitasiHtml(deskripsi)}</p>
</body>
</html>`;

  res.type('html').send(html);
}

module.exports = { pratinjauKonten };
