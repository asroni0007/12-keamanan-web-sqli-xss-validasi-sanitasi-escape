require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { cekKoneksiDatabase } = require('./config/db');
const produkRoutes = require('./routes/produkRoutes');
const aiRoutes = require('./routes/aiRoutes');
const { keamananHeader } = require('./middleware/keamananHeader');
const { pratinjauKonten } = require('./controllers/pratinjauController');
const errorHandler = require('./middleware/errorHandler');
const { redaksiRahasia, PESAN_UMUM_500 } = require('./utils/redaksi');

const app = express();

// Header tidak perlu memberi tahu jenis server.
app.disable('x-powered-by');
app.use(keamananHeader);

// CORS ditutup kecuali origin tertentu diisi lewat CORS_ORIGIN.
// Frontend di folder public sudah satu origin dengan server.
app.use(cors({ origin: process.env.CORS_ORIGIN || false }));

// Batas ukuran body mengurangi risiko permintaan raksasa.
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', async (req, res) => {
  try {
    const db = await cekKoneksiDatabase();
    res.json({ sukses: true, pesan: 'Server dan database aktif.', db, ai_provider: process.env.AI_PROVIDER || 'mock' });
  } catch (error) {
    console.error('[status]', redaksiRahasia(error.message));
    res.status(500).json({ sukses: false, pesan: 'Database belum terkoneksi.', detail: [PESAN_UMUM_500] });
  }
});

app.use('/api/produk', produkRoutes);
app.use('/api/ai', aiRoutes);

app.get('/pratinjau', pratinjauKonten);

app.use((req, res) => {
  res.status(404).json({ sukses: false, pesan: 'Endpoint tidak ditemukan.' });
});

app.use(errorHandler);

module.exports = app;
