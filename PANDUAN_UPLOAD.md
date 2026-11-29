# Panduan Upload ke Repository

1. Ekstrak zip paket ini. Berkas akan berada langsung di tingkat atas (`src/`, `materi/`, `panduan/`, dan seterusnya).
2. Di Finder (macOS), tekan **Cmd + Shift + .** agar berkas tersembunyi terlihat. Pastikan `.gitignore` dan `src/.env.example` ikut dipilih.
3. Jangan unggah `.env`, `node_modules/`, atau `hasil-pengujian.md`. Ketiganya sudah dikecualikan oleh `.gitignore`.
4. Setelah upload, periksa di GitHub bahwa `.gitignore` dan `src/.env.example` ada dan bahwa tidak ada `.env`.
5. Jika pernah mengunggah `.env` sebelumnya, cabut API key dan password yang ada di dalamnya, lalu buat yang baru.
