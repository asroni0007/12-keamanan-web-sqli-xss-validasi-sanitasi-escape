# Checklist Keamanan (Pertemuan 12)

- [ ] `npm install` berjalan tanpa error.
- [ ] `npm test` menghasilkan 94 tes, 89 lulus, 0 gagal, 5 dilewati.
- [ ] Payload `1 OR 1=1` pada produk_id ditolak dengan status 400.
- [ ] Payload SQL pada gaya dikirim sebagai parameter, bukan digabung ke SQL.
- [ ] Tag `<script>` pada gaya ditolak.
- [ ] `public/app.js` tidak memakai `innerHTML` untuk data dari server.
- [ ] Respons halaman utama memuat Content-Security-Policy.
- [ ] Judul `<script>` di /pratinjau tampil sebagai teks yang di-escape.
- [ ] Respons error tidak memuat stack trace, pesan SQL, atau password.
- [ ] `.env` tidak ada di repository, dan `.env.example` berisi nilai kosong.
- [ ] `.gitignore` memuat `.env` dan `node_modules/`.
- [ ] `hasil-pengujian.md` sudah dibuat dan dilampirkan pada laporan.
