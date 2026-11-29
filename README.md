# Pertemuan 12: Keamanan Dasar Aplikasi Web (SQL Injection, XSS, Validasi, Sanitasi, dan Escape HTML)

**CPMK53 · Amanah · Secure by design · Bobot 4% (RPS TI-501)**

Pertemuan ini melanjutkan kode Pertemuan 11 (aplikasi Asisten AI untuk UMKM) dengan lapisan keamanan dan tes keamanan.

## Capaian Pembelajaran

Mahasiswa mampu mengevaluasi keamanan dasar aplikasi web melalui pengujian dan analisis kerentanan.

## Isi Paket

| Folder / berkas | Isi |
|---|---|
| `src/` | Aplikasi Express + MySQL dengan validasi, sanitasi, header keamanan, dan tes keamanan |
| `materi/` | Slide PPT 28 halaman (kode diambil langsung dari `src/`) |
| `panduan/` | Panduan praktikum PDF, langkah demi langkah |
| `assets/` | Diagram alur pertahanan berlapis, query aman, dan output aman (SVG) |
| `demo-opsional/` | Demo DOM-based XSS: data dari `location.hash` dipasang lewat `textContent` |
| `tugas/` | Instruksi tugas, rubrik, checklist, dan template laporan |
| `uml/` | Diagram UML Mermaid: `UML_Struktur_Folder_tests.md` (struktur folder tes), `behavior/` (diagram behavior), dan `structural/` (diagram structural) |
| `PANDUAN_UPLOAD.md` | Langkah upload ke GitHub, termasuk nama dotfiles yang benar |

## Yang Berubah dari Pertemuan 11

| Area | Sebelum (Pertemuan 11) | Sesudah (Pertemuan 12) |
|---|---|---|
| Nama produk di frontend | `innerHTML` (berisiko XSS) | `textContent` lewat `createElement` |
| Gambar dari respons | Diterima apa adanya | Hanya URL berawalan `/generated/` |
| Validasi `produk_id` | `Number()` menerima `[1]` dan `"1e3"` | Cek tipe, lalu bilangan bulat positif maksimal 9 digit |
| Validasi gaya dan kanal | Hanya cek panjang minimal | Batas 3 sampai 50 karakter, tolak `<` dan `>` |
| Sanitasi | Tidak ada | `sanitasiTeks` membuang karakter kontrol dan merapikan spasi |
| Error ke klien | Pesan error mentah (termasuk SQL) | Pesan umum; detail hanya di log dengan rahasia disamarkan |
| Header HTTP | Tidak ada | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, CSP |
| Ukuran body | Batas 1 MB | Batas 100 KB, respons 413 jika terlampaui |
| CORS | Terbuka untuk semua origin | Ditutup kecuali `CORS_ORIGIN` diisi |
| Prompt di respons | Dikirim ke klien (`prompt_preview`) | Tidak dikirim |
| Reflected XSS | Tidak ada | Halaman `/pratinjau`: judul di-escape, deskripsi lewat sanitizer allowlist |
| Sanitizer HTML | Tidak ada | `sanitasiHtml` dengan allowlist pasangan `b` dan `i`, serta `br` |
| Tes SQLi integrasi | Tidak ada | Payload pada gaya tersimpan sebagai teks literal di `konten_ai` |
| Versi Node | Tidak tercantum | `engines` di package.json: Node 18.2 atau lebih baru |
| `.gitignore` | Hanya di `src/` | Juga di tingkat paket |
| Tes | 42 tes | 117 tes (74 tes keamanan baru, 1 tes integrasi SQLi baru) |

## Cara Menjalankan

```bash
cd src
npm install
npm test
npm run test:keamanan
```

Hasil yang diharapkan ada dua kondisi:

- **Tanpa MySQL** (`npm test`): **117 tes, 112 lulus, 0 gagal, 5 dilewati**. Lima tes yang dilewati adalah tes integrasi MySQL.
- **Dengan MySQL** (`INTEGRASI_DB=1 npm test`, `schema.sql` sudah diimpor): **117 tes, 117 lulus, 0 gagal, 0 dilewati**.

Untuk menjalankan satu berkas saja, gunakan `node` langsung, misalnya:

```bash
node --test tests/keamanan/xss-kuat.test.js
```

Jangan memakai `npm run` dengan nama berkas, karena script npm hanya menerima nama script.

Tes per berkas. Pasangan `*-lemah` dan `*-kuat` adalah latihan: yang lemah tetap lulus walau pengamanan dihapus, yang kuat gagal jika pengamanan dirusak.

| Berkas tes | Jumlah | Yang diuji |
|---|---|---|
| `tests/keamanan/sqli.test.js` | 12 | Payload produk_id, parameter query, struktur SQL |
| `tests/keamanan/xss.test.js` | 7 | Tanda HTML, escapeHtml, innerHTML, CSP |
| `tests/keamanan/xss-lanjutan.test.js` | 6 | Reflected XSS di /pratinjau, batas judul, demo DOM-based |
| `tests/keamanan/sanitize-html.test.js` | 6 | Allowlist sanitizer HTML: pasangan utuh, atribut, penutup lepas |
| `tests/keamanan/sanitasi-validasi.test.js` | 7 | Sanitasi, batas panjang, tipe input |
| `tests/keamanan/header-keamanan.test.js` | 5 | Header keamanan HTTP |
| `tests/keamanan/error-handler.test.js` | 3 | JSON rusak, body besar, error tanpa detail |
| `tests/keamanan/kunci-api.test.js` | 5 | Redaksi rahasia, `.env.example`, `.gitignore`, respons |
| `tests/keamanan/header-lemah.test.js` | 2 | Latihan lemah: header hanya dicek keberadaannya |
| `tests/keamanan/header-kuat.test.js` | 4 | Latihan kuat: nilai header dicek tepat (gagal jika `nosniff` diubah) |
| `tests/keamanan/xss-lemah.test.js` | 2 | Latihan lemah: hanya status dan panjang respons |
| `tests/keamanan/xss-kuat.test.js` | 2 | Latihan kuat: hasil escape tepat (gagal jika `escapeHtml` dimatikan) |
| `tests/keamanan/sqli-lemah.test.js` | 1 | Latihan lemah: hanya status 400 |
| `tests/keamanan/sqli-kuat.test.js` | 3 | Latihan kuat: status, detail, dan database tidak dipanggil |
| `tests/keamanan/kunci-api-lemah.test.js` | 1 | Latihan lemah: pola `AIza` secara umum |
| `tests/keamanan/kunci-api-kuat.test.js` | 2 | Latihan kuat: nilai rahasia unik (gagal jika `redaksiRahasia` dimatikan) |
| `tests/keamanan/campuran-lemah.test.js` | 3 | Contoh campuran lemah untuk latihan |
| `tests/keamanan/campuran-kuat.test.js` | 3 | Contoh campuran kuat untuk latihan (gagal saat escape dimatikan) |
| **Total tes keamanan** | **74** | |

Tes integrasi dengan MySQL (opsional). Jalankan perintah berikut di dalam folder `src/`, bukan di root repo. Jika terminal sudah berada di folder `src/`, lewati baris `cd src`.

```bash
cd src
cp .env.example .env
mysql -u root -p < database/schema.sql
INTEGRASI_DB=1 npm run test:integrasi
```

- Setelah `.env` dibuat, isi `DB_USER` dan `DB_PASSWORD` dengan nilai MySQL Anda.
- `mysql -u root -p` meminta password di terminal. Perintah ini membuat tabel dan tiga produk contoh.
- Jangan menulis komentar `#` di samping perintah. macOS memakai zsh, dan zsh akan menganggap komentar itu sebagai argumen tambahan sehingga perintah gagal.

Laporan tabel hasil tes: `npm run test:laporan` menulis `hasil-pengujian.md`.

## Keamanan Rahasia

- `.env` berisi password dan API key. File ini tidak pernah di-commit (sudah ada di `.gitignore`).
- `.env.example` hanya berisi nama variabel dengan nilai kosong.
- Jika API key pernah ikut terunggah, anggap sudah bocor: cabut di penyedia, buat yang baru, lalu bersihkan riwayat repository.

## Catatan

- Langkah integrasi dengan MySQL membutuhkan `schema.sql` yang sudah diimpor. Tanpa itu, tes POST produk akan gagal.
- Verifikasi: di macOS dengan MySQL dan `schema.sql` yang diimpor, `INTEGRASI_DB=1 npm test` menghasilkan 117 tes lulus tanpa tes yang dilewati.
- Pertahanan di paket ini adalah contoh belajar, bukan solusi produksi. Untuk produksi, pertimbangkan pustaka seperti `helmet`, rate limiting, dan autentikasi.
