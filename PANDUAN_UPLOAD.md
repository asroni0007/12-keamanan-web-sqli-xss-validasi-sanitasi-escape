# Panduan Upload ke Repository

Panduan ini untuk mengunggah paket Pertemuan 12 ke GitHub. Ikuti urutannya agar semua berkas, termasuk berkas tersembunyi, masuk ke lokasi yang benar.

## 1. Siapkan berkas

1. Ekstrak zip. Berkas akan berada langsung di tingkat atas (`src/`, `materi/`, `panduan/`, `uml/`, dan seterusnya).
2. Di Finder (macOS), tekan **Cmd + Shift + .** agar berkas tersembunyi terlihat.

## 2. Pastikan nama berkas benar

Nama berkas harus diawali titik. Jika titik hilang saat diunggah, GitHub menyimpannya sebagai `gitignore`, `env.example`, atau `gitkeep`, dan tes akan gagal.

| Berkas | Lokasi di repo |
|---|---|
| `.gitignore` | Root repo |
| `src/.gitignore` | Folder `src/` |
| `src/.env.example` | Folder `src/` |
| `src/public/generated/.gitkeep` | Folder `src/public/generated/` |

## 3. Jangan unggah berkas rahasia

- Jangan unggah `.env`, `node_modules/`, atau `hasil-pengujian.md`. Ketiganya sudah dikecualikan oleh `.gitignore`.
- `src/.env.example` hanya berisi nama variabel dengan nilai kosong.

## 4. Unggah ke GitHub

1. Buka repo, lalu pilih **Add file → Upload files**.
2. Untuk berkas dengan nama diawali titik, unggah dari Finder setelah titik terlihat, atau buat berkas langsung dengan **Add file → Create new file** dan ketik nama lengkapnya, misalnya `src/.env.example`.
3. Jika ada berkas salah nama di root (`env.example`, `gitignore`, `gitkeep`), hapus dulu.
4. Commit dengan pesan yang jelas, misalnya "Perbaiki dotfiles dan UML".

## 5. Periksa setelah upload

1. Pastikan `.gitignore` dan `src/.env.example` ada di lokasi yang benar.
2. Pastikan tidak ada `.env` di repo.
3. Jika pernah mengunggah `.env` sebelumnya, cabut API key dan password di dalamnya, lalu buat yang baru.
4. Jalankan `npm run test:keamanan` dari folder `src/` setelah clone. Hasilnya harus 74 tes lulus.
