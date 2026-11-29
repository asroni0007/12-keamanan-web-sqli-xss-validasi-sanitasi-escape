// Penangkap error terakhir. Klien hanya menerima pesan singkat dan format JSON yang konsisten,
// tanpa stack trace, pesan SQL, atau nilai rahasia.
const { redaksiRahasia, PESAN_UMUM_500 } = require('../utils/redaksi');

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      sukses: false,
      pesan: 'Format JSON tidak valid.',
      detail: ['Body permintaan harus berupa JSON yang valid.']
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      sukses: false,
      pesan: 'Ukuran body permintaan terlalu besar.',
      detail: ['Ukuran body maksimal 100 KB.']
    });
  }

  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}:`, redaksiRahasia(err.message));
  res.status(500).json({ sukses: false, pesan: 'Terjadi kesalahan pada server.', detail: [PESAN_UMUM_500] });
}

module.exports = errorHandler;
