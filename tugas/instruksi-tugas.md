# Instruksi Tugas: Keamanan Dasar Aplikasi Web (Pertemuan 12)

## Tujuan

Menguji dan menganalisis keamanan aplikasi Asisten AI untuk UMKM, lalu membuktikan perbaikan dengan tes.

## Yang Harus Dikerjakan

1. Jalankan `npm test` dan pastikan hasilnya 94 tes dengan 89 lulus dan 5 dilewati.
2. Tambahkan minimal **tiga payload SQL Injection** baru pada `tests/keamanan/sqli.test.js`. Pastikan semuanya ditolak atau aman.
3. Tambahkan minimal **satu payload XSS** yang belum tercakup, misalnya atribut `onmouseover`, pada `tests/keamanan/xss.test.js`.
4. Buat tabel analisis temuan dengan minimal **empat temuan**. Satu temuan harus Anda cari sendiri di kode.
5. Untuk setiap temuan tulis: kondisi sebelum, bukti, perbaikan, dan tes yang membuktikan perbaikan.
6. Jelaskan dalam satu paragraf mengapa validasi di server tetap diperlukan walaupun frontend sudah memeriksa input.
7. Serahkan: laporan (`hasil-pengujian.md` dan tabel analisis), serta kode tes yang Anda tambahkan.

## Format Penyerahan

- Laporan dalam format PDF atau DOCX.
- Repository atau zip berisi perubahan Anda.
- Jangan menyertakan `.env` atau API key.
