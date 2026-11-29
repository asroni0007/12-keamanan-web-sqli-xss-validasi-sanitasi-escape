const { pool } = require('../config/db');
const { validasiPermintaanKontenAI, normalisasiPermintaanKontenAI } = require('../validators/aiValidator');
const { generateKontenProduk } = require('../services/aiService');
const { redaksiRahasia, PESAN_UMUM_500 } = require('../utils/redaksi');

async function generateKontenProdukAI(req, res) {
  const errors = validasiPermintaanKontenAI(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ sukses: false, pesan: 'Input belum valid.', detail: errors });
  }

  const { produkId, gaya, kanal } = normalisasiPermintaanKontenAI(req.body);

  try {
    // Semua nilai dikirim sebagai parameter (?), tidak pernah digabung ke teks SQL.
    const [rows] = await pool.query(`
      SELECT p.*, k.nama AS kategori
      FROM produk p
      JOIN kategori k ON k.id = p.kategori_id
      WHERE p.id = ?
    `, [produkId]);

    if (rows.length === 0) {
      return res.status(404).json({ sukses: false, pesan: 'Produk tidak ditemukan.' });
    }

    const produk = rows[0];
    const ai = await generateKontenProduk({ produk, gaya, kanal });

    await pool.query(
      'INSERT INTO konten_ai (produk_id, gaya, hasil, provider) VALUES (?, ?, ?, ?)',
      [produkId, gaya, ai.hasil, ai.provider]
    );

    res.json({
      sukses: true,
      pesan: 'Konten AI berhasil dibuat.',
      provider: ai.provider,
      produk,
      hasil: ai.hasil
    });
  } catch (error) {
    // Detail asli hanya masuk ke log, dengan rahasia yang sudah disamarkan.
    console.error('[generate-konten]', redaksiRahasia(error.message));
    res.status(500).json({ sukses: false, pesan: 'Gagal membuat konten AI.', detail: [PESAN_UMUM_500] });
  }
}

module.exports = { generateKontenProdukAI };
