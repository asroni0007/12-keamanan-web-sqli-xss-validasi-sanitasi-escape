// Database tiruan: menggantikan pool.query() untuk pengujian tanpa MySQL.
// Setiap panggilan dicatat agar tes dapat memeriksa SQL dan parameter yang dikirim.
const { pool } = require('../../config/db');

function pasangDatabaseTiruan({ produk = [], kategori = 'Kuliner', gagal = false } = {}) {
  const asli = pool.query;
  const panggilan = [];

  pool.query = async (sql, params = []) => {
    panggilan.push({ sql: String(sql), params });
    if (gagal) {
      throw new Error('Koneksi database ditolak (simulasi)');
    }
    if (/INSERT INTO konten_ai/i.test(sql)) {
      return [{ insertId: 1, affectedRows: 1 }];
    }
    if (/FROM produk/i.test(sql)) {
      const id = params[0];
      const hasil = id === undefined ? produk : produk.filter(p => p.id === id);
      return [hasil.map(p => ({ kategori, ...p }))];
    }
    return [[]];
  };

  return {
    panggilan,
    selesai() {
      pool.query = asli;
    }
  };
}

module.exports = { pasangDatabaseTiruan };
