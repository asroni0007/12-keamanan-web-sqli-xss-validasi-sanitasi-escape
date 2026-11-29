const { pool } = require('../config/db');
const { redaksiRahasia, PESAN_UMUM_500 } = require('../utils/redaksi');

async function listProduk(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT p.id, p.nama, p.harga, p.stok, p.target_pasar, p.deskripsi,
             k.nama AS kategori
      FROM produk p
      JOIN kategori k ON k.id = p.kategori_id
      ORDER BY p.id ASC
    `);
    res.json({ sukses: true, pesan: 'Daftar produk berhasil diambil.', data: rows });
  } catch (error) {
    console.error('[produk]', redaksiRahasia(error.message));
    res.status(500).json({ sukses: false, pesan: 'Gagal mengambil produk.', detail: [PESAN_UMUM_500] });
  }
}

module.exports = { listProduk };
