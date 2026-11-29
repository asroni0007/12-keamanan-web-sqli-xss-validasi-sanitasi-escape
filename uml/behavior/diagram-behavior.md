# Diagram Behavior — TI-501 Pertemuan 12 (Keamanan Web)

Diagram ini diadaptasi dari Diagram UML Pertemuan 11 dan disesuaikan dengan kode di `src/` Pertemuan 12: validasi server, normalisasi, parameter query, respons tanpa prompt, error generik, halaman `/pratinjau`, dan tes keamanan.

Semua diagram ditulis dengan Mermaid. Buka di GitHub, VS Code (ekstensi Mermaid), atau https://mermaid.live.

## B1. Use case diagram

Aktor dan fungsi yang berlaku di Pertemuan 12, termasuk pengamanan dan tes keamanan.

```mermaid
flowchart LR
  P(["Pemilik UMKM"])
  M(["Mahasiswa / Penguji"])
  L(["Layanan AI"])
  subgraph SYS["Sistem Asisten AI UMKM (Pertemuan 12)"]
    UC1(["Lihat daftar produk"])
    UC2(["Generate konten promosi"])
    UC3(["Validasi input di klien"])
    UC4(["Validasi dan normalisasi di server"])
    UC5(["Simpan ke konten_ai dengan parameter"])
    UC6(["Pratinjau judul dan deskripsi aman"])
    UC7(["Jalankan tes keamanan"])
    UC8(["Jalankan latihan lemah dan kuat"])
    UC9(["Jalankan tes integrasi MySQL"])
    UC10(["Buat laporan hasil uji"])
  end
  P --> UC1
  P --> UC2
  P --> UC6
  M --> UC7
  M --> UC8
  M --> UC9
  M --> UC10
  UC2 -. "include" .-> UC3
  UC2 -. "include" .-> UC4
  UC2 -. "include" .-> UC5
  UC2 --> L
```

## B2a. Activity diagram: POST /api/ai/generate-konten

Alur dari validasi klien sampai respons. Cabang 400 menyertakan daftar `detail`, cabang 500 hanya mengirim pesan umum, dan prompt tidak pernah dikirim ke klien.

```mermaid
flowchart TD
  S((Mulai)) --> V0{"Validasi klien: produk, gaya, kanal"}
  V0 -- "Tidak" --> Y["Tampilkan pesan, tanpa request"]
  V0 -- "Ya" --> A["Kirim POST /api/ai/generate-konten"]
  A --> B{"validasiPermintaanKontenAI: daftar error kosong?"}
  B -- "Tidak" --> C["400 dengan pesan dan detail"]
  B -- "Ya" --> N["normalisasiPermintaanKontenAI: produkId, gaya, kanal"]
  N --> D["SELECT ... WHERE p.id = ? dengan parameter"]
  D --> E{"Produk ditemukan?"}
  E -- "Tidak" --> F["404 Produk tidak ditemukan"]
  E -- "Ya" --> G["generateKontenProduk: buat prompt"]
  G --> H{"AI_PROVIDER"}
  H -- "mock" --> I["Hasil mock"]
  H -- "gemini atau openai" --> J["Panggil API AI dari server"]
  J -- "Gagal" --> K["Log dengan redaksiRahasia, kirim 500 pesan umum"]
  J -- "Berhasil" --> L["Ambil teks hasil"]
  I --> M["INSERT konten_ai dengan parameter"]
  L --> M
  M --> O["200: sukses, pesan, provider, produk, hasil"]
  Y --> Z((Selesai))
  C --> Z
  F --> Z
  K --> Z
  O --> Z
```

## B2b. Activity diagram: GET /pratinjau

Alur halaman pratinjau yang menjadi contoh XSS yang dipantulkan dan cara mengamankannya.

```mermaid
flowchart TD
  S2((Mulai)) --> R1["Terima query judul dan deskripsi"]
  R1 --> T1{"Keduanya string?"}
  T1 -- "Tidak" --> T2["Anggap kosong"]
  T1 -- "Ya" --> T3["sanitasiTeks: buang kontrol, rapikan spasi"]
  T2 --> T4["Potong judul 200 karakter"]
  T3 --> T4
  T4 --> T5["escapeHtml pada judul"]
  R1 --> D1["Potong deskripsi 1000 karakter"]
  D1 --> D2["sanitasiHtml: hanya b, i, br berpasangan"]
  T5 --> OUT["Kirim text/html dengan CSP"]
  D2 --> OUT
  OUT --> Z2((Selesai))
```

## B3. Sequence diagram (aplikasi)

Urutan pesan saat pemilik UMKM membuat konten. Teks dari server ditampilkan dengan `textContent`.

```mermaid
sequenceDiagram
  actor U as Pemilik UMKM
  participant B as Browser (app.js)
  participant R as aiRoutes
  participant C as aiController
  participant V as aiValidator
  participant D as MySQL (pool)
  participant S as aiService
  U->>B: Pilih produk, isi gaya dan kanal, klik Generate
  B->>R: POST /api/ai/generate-konten (JSON, maks 100 KB)
  R->>C: generateKontenProdukAI(req, res)
  C->>V: validasiPermintaanKontenAI(body)
  V-->>C: daftar error kosong
  C->>V: normalisasiPermintaanKontenAI(body)
  V-->>C: produkId, gaya, kanal
  C->>D: SELECT produk JOIN kategori WHERE p.id = ?
  D-->>C: 1 baris produk
  C->>S: generateKontenProduk({ produk, gaya, kanal })
  S-->>C: provider, prompt, hasil
  C->>D: INSERT INTO konten_ai (?, ?, ?, ?)
  D-->>C: OK
  C-->>B: 200 sukses, pesan, provider, produk, hasil (tanpa prompt)
  Note over B: Hasil ditampilkan dengan textContent
  B-->>U: Tampilkan hasil konten
```

## B4. Sequence diagram (pengujian keamanan)

Urutan saat mahasiswa menjalankan `npm run test:keamanan` untuk satu berkas tes XSS.

```mermaid
sequenceDiagram
  actor T as Mahasiswa
  participant N as node --test
  participant K as xss-kuat.test.js
  participant H as server-uji (helper)
  participant A as app.js (Express)
  participant X as escapeHtml
  T->>N: npm run test:keamanan
  N->>K: jalankan tes XSS kuat
  K->>H: jalankanServer()
  H->>A: listen di port acak
  K->>A: GET /pratinjau?judul=payload XSS (script)
  A->>X: escapeHtml(judul)
  X-->>A: teks yang di-escape
  A-->>K: 200 text/html
  K->>K: assert hasil escape ada dan tag script mentah tidak ada
  K->>H: tutup server
  N-->>T: ringkasan lulus dan gagal
```

## B5. State diagram

Perpindahan status antarmuka dari validasi klien sampai respons.

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Diperiksa: klik Generate
  Diperiksa --> Ditolak: validasi klien gagal
  Diperiksa --> Mengirim: validasi klien lolos
  Mengirim --> Menampilkan: 200 OK
  Mengirim --> Ditolak: 400 dengan detail
  Mengirim --> TidakDitemukan: 404 Not Found
  Mengirim --> Galat: 500 atau 413 atau jaringan gagal
  Ditolak --> Idle: perbaiki input
  TidakDitemukan --> Idle: pilih produk lain
  Galat --> Idle: coba lagi
  Menampilkan --> Idle: buat konten baru
```

## Catatan

- Nama fungsi dan berkas mengikuti kode di `src/` Pertemuan 12.
- Diagram B2b dan B4 ditambahkan untuk keamanan; diagram lainnya dipertahankan dari Pertemuan 11 dan disesuaikan.
- Diagram B5 menggambarkan status antarmuka, bukan alur tes.
