const app = require('./app');

const PORT = Number(process.env.PORT || 3000);

// listen() hanya dijalankan saat file ini dipanggil langsung, bukan saat diuji.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server Pertemuan 12 berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
