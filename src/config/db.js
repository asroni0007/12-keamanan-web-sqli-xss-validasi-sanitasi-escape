const mysql = require('mysql2/promise');

const konfigurasiDatabase = {
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'asisten_ai_umkm',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: false
};

if (process.env.DB_SOCKET) {
  konfigurasiDatabase.socketPath = process.env.DB_SOCKET;
} else {
  konfigurasiDatabase.host = process.env.DB_HOST || 'localhost';
  konfigurasiDatabase.port = Number(process.env.DB_PORT || 3306);
}

const pool = mysql.createPool(konfigurasiDatabase);

async function cekKoneksiDatabase() {
  const [rows] = await pool.query('SELECT NOW() AS waktu_server');
  return rows[0];
}

module.exports = { pool, cekKoneksiDatabase };