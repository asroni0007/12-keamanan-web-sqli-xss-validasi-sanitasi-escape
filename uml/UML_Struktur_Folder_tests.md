# UML Struktur Folder `src/tests` (TI-501 Pertemuan 12)

Diagram ini memakai Mermaid. Buka di GitHub, VS Code (ekstensi Markdown Preview Mermaid), atau https://mermaid.live.

## 1. Diagram Komponen: struktur folder dan ketergantungan

Menunjukkan folder `src/tests/` dan file kode yang diimpor oleh tiap kelompok tes. Diagram ini dibuat dengan flowchart karena Mermaid tidak memiliki package diagram bawaan.

```mermaid
flowchart TB
    subgraph TESTS["src/tests"]
        direction TB
        UNIT["unit/<br/>aiValidator, aiService,<br/>bentuk-respons, validasi-klien,<br/>ringkas-hasil"]
        API["api/<br/>api.test.js<br/>status-http.test.js"]
        INTEG["integrasi/<br/>integrasi.test.js<br/>alur-tiruan.test.js"]
        SKEN["skenario/<br/>skenario.js<br/>skenario.test.js"]
        KEAM["keamanan/<br/>sqli, xss, sanitasi,<br/>header, error-handler,<br/>kunci-api, sanitize-html,<br/>xss-lanjutan<br/>+ pasangan lemah dan kuat<br/>+ campuran lemah dan kuat"]
        HELP["helpers/<br/>lingkungan.js<br/>stub-db.js<br/>server-uji.js<br/>bentuk-respons.js"]
    end

    subgraph APP["src/ (kode aplikasi)"]
        APPJS["app.js"]
        ROUTES["routes/"]
        CTRL["controllers/"]
        VAL["validators/"]
        SVC["services/"]
        MW["middleware/"]
        UTIL["utils/"]
        DB["config/db.js"]
        PUB["public/js/<br/>validasi-klien.js"]
        SCR["scripts/<br/>ringkas-hasil.js"]
    end

    UNIT --> VAL
    UNIT --> SVC
    UNIT --> HELP
    UNIT --> PUB
    UNIT --> SCR
    API --> APPJS
    API --> HELP
    INTEG --> APPJS
    INTEG --> HELP
    INTEG --> DB
    SKEN --> APPJS
    SKEN --> HELP
    KEAM --> APPJS
    KEAM --> HELP
    KEAM --> MW
    KEAM --> UTIL
    KEAM --> DB
    HELP --> APPJS
    HELP --> DB
    APPJS --> ROUTES
    ROUTES --> CTRL
    CTRL --> VAL
    CTRL --> SVC
    CTRL --> UTIL
    CTRL --> DB
    APPJS --> MW
```

Yang perlu dijelaskan ke mahasiswa: `helpers/` dipakai bersama oleh hampir semua kelompok tes. Tes keamanan juga menguji `utils/` dan `middleware/` secara langsung.

## 2. Diagram Urutan (Sequence Diagram): tes integrasi satu endpoint

Menjelaskan apa yang terjadi saat `integrasi.test.js` mengirim request ke `POST /api/ai/generate-konten`.

```mermaid
sequenceDiagram
    autonumber
    participant T as integrasi.test.js
    participant L as lingkungan.js
    participant S as server-uji.js
    participant A as app.js
    participant C as aiController
    participant V as aiValidator
    participant AI as aiService mock
    participant DB as config/db.js pool

    T->>L: require, AI_PROVIDER=mock
    T->>S: jalankanServer()
    S->>A: app.listen dengan port 0
    A-->>S: server aktif
    S-->>T: base URL
    T->>S: kirimJson(base, "/api/ai/generate-konten", body)
    S->>A: HTTP POST
    A->>C: generateKontenProdukAI(req, res)
    C->>V: validasiPermintaanKontenAI(body)
    V-->>C: daftar error kosong
    C->>V: normalisasiPermintaanKontenAI(body)
    V-->>C: produkId, gaya, kanal
    C->>DB: SELECT produk JOIN kategori WHERE p.id = ?
    DB-->>C: baris produk
    C->>AI: generateKontenProduk(produk, gaya, kanal)
    AI-->>C: hasil konten (mock)
    C->>DB: INSERT konten_ai (parameter ?)
    DB-->>C: OK
    C-->>A: 200 JSON {sukses, pesan, hasil}
    A-->>S: respons
    S-->>T: { status, body }
    T->>T: assert status 200 dan bentuk body
    T->>DB: pool.end() (test.after)
```

Yang perlu dijelaskan: tes integrasi memakai database sungguhan lewat `pool`, dan koneksinya harus ditutup di `test.after` agar proses tidak menggantung.

## 3. Diagram Aktivitas (Activity Diagram): alur menjalankan tes

Menjelaskan perintah `npm test`, `npm run test:integrasi`, dan `npm run test:laporan`, serta keputusan saat database tidak tersedia.

```mermaid
flowchart TD
    START([Mulai]) --> PILIH{Perintah apa?}
    PILIH -->|npm test| ALL["node --test<br/>semua file *.test.js"]
    PILIH -->|npm run test:integrasi| INT["node --test<br/>integrasi.test.js saja"]
    PILIH -->|npm run test:laporan| LAP["node --test<br/>reporter tap"]

    ALL --> CEK{"INTEGRASI_DB=1<br/>dan MySQL aktif?"}
    INT --> CEK
    LAP --> CEK

    CEK -->|tidak| SKIP["Tes integrasi dilewati skip,<br/>tes lain tetap jalan"]
    CEK -->|ya| RUN["Jalankan tes integrasi<br/>ke database"]

    SKIP --> HASIL["Tampilkan hasil<br/>pass / fail / skip"]
    RUN --> HASIL

    LAP --> TULIS["ringkas-hasil.js<br/>tulis hasil-pengujian.md"]
    TULIS --> HASIL

    HASIL --> AKHIR{"Semua pass<br/>(skip diabaikan)?"}
    AKHIR -->|ya| OK([Selesai: lulus])
    AKHIR -->|tidak| PERBAIKI["Periksa tes yang gagal<br/>lalu ulangi"]
    PERBAIKI --> PILIH
```

Catatan: `npm test` tidak menulis `hasil-pengujian.md`. Hanya `npm run test:laporan` yang menulisnya.

## 4. Diagram Mindmap: ringkasan isi tiap folder

Membantu mahasiswa memahami isi dan cakupan setiap folder. Diagram ini bukan piramida pengujian, tetapi peta isi folder.

```mermaid
mindmap
  root((src/tests))
    unit
      validator input
      service AI
      utilitas respons
      validasi klien
      ringkas hasil laporan
    api
      endpoint status
      endpoint produk dan AI
      status HTTP
    integrasi
      Express + database
      alur tiruan
      butuh MySQL dengan INTEGRASI_DB=1
    skenario
      alur pengguna
    keamanan
      SQL Injection
      XSS dan escape
      sanitasi dan validasi
      header keamanan
      error handler
      API key
      pasangan lemah dan kuat
        header, XSS, SQLi, API key
        campuran sebagai contoh gabungan
    helpers
      lingkungan
      stub database
      server uji
```

## 4b. Diagram Aktivitas (Activity Diagram): persiapan database sebelum tes integrasi

Menjelaskan langkah dari README yang harus dilakukan sebelum `INTEGRASI_DB=1 npm run test:integrasi`. Semua perintah dijalankan di dalam folder `src/`, bukan di root repo.

```mermaid
flowchart TD
    MULAI([Mulai di folder src/]) --> ENV["cp .env.example .env"]
    ENV --> ISI["Isi DB_USER dan DB_PASSWORD<br/>di file .env"]
    ISI --> MYSQL{"MySQL berjalan?<br/>misalnya XAMPP atau MariaDB"}
    MYSQL -->|tidak| NYALAKAN["Nyalakan MySQL terlebih dahulu"]
    NYALAKAN --> MYSQL
    MYSQL -->|ya| IMPOR["mysql -u root -p &lt; database/schema.sql<br/>membuat tabel dan tiga produk contoh"]
    IMPOR --> GAGAL{"Impor berhasil?"}
    GAGAL -->|tidak| PERIKSA["Periksa path file dan<br/>hak akses user MySQL"]
    PERIKSA --> IMPOR
    GAGAL -->|ya| TES["INTEGRASI_DB=1 npm run test:integrasi"]
    TES --> SELESAI([Selesai])
```

Catatan untuk mahasiswa: file `.env.example` dan `database/schema.sql` ada di folder `src/`, bukan di folder root repo. Jika perintah dijalankan dari root, `cp` dan `mysql` akan gagal menemukan file.

## Catatan untuk dosen

- Versi ini sudah diperiksa secara manual terhadap sintaks Mermaid. Pastikan setiap diagram tampil di GitHub sebelum dibagikan ke mahasiswa.

- Diagram 1 cocok untuk menjelaskan struktur folder dan ketergantungan. Diagram 2 cocok untuk alur satu tes integrasi. Diagram 3 cocok untuk menjelaskan perintah npm. Diagram 4 cocok sebagai ringkasan untuk slide pembuka.
- Tidak dibuat class diagram karena kode `src/` berbentuk fungsi modul (`module.exports`), bukan kelas. Class diagram akan memaksa mahasiswa membayangkan kelas yang tidak ada.
