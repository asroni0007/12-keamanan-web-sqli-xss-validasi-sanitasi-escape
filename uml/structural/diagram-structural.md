# Diagram Structural — TI-501 Pertemuan 12 (Keamanan Web)

Diagram ini diadaptasi dari Diagram UML Pertemuan 11 dan disesuaikan dengan struktur `src/` Pertemuan 12: middleware keamanan, utilitas escape dan sanitasi, controller pratinjau, validator dengan normalisasi, dan tes keamanan.

Semua diagram ditulis dengan Mermaid. Buka di GitHub, VS Code (ekstensi Mermaid), atau https://mermaid.live.

## S1. Class diagram

Kelas dan modul aplikasi, utilitas keamanan, validator klien, database tiruan, dan helper tes.

```mermaid
classDiagram
direction LR
class Produk {
  +int id
  +int kategori_id
  +string nama
  +decimal harga
  +int stok
  +string target_pasar
  +string deskripsi
}
class KontenAI {
  +int id
  +int produk_id
  +string gaya
  +string hasil
  +string provider
}
class AiRoutes {
  +router Router
}
class ProdukRoutes {
  +router Router
}
class AiController {
  +generateKontenProdukAI(req, res)
}
class ProdukController {
  +listProduk(req, res)
}
class PratinjauController {
  +pratinjauKonten(req, res)
}
class AiValidator {
  +validasiPermintaanKontenAI(body) List~string~
  +normalisasiPermintaanKontenAI(body) Input
  +periksaProdukId(nilai) bool
  +periksaTeks(nilaiMentah, nama, minimal, maksimal, errors, pesanMinimal)
}
class AiService {
  +buatPromptKontenProduk(data) string
  +generateKontenProduk(data) Hasil
}
class KeamananHeader {
  +keamananHeader(req, res, next)
  +KEBIJAKAN_CSP string
}
class ErrorHandler {
  +errorHandler(err, req, res, next)
}
class Redaksi {
  +redaksiRahasia(teks) string
  +PESAN_UMUM_500 string
}
class EscapeHtml {
  +escapeHtml(teks) string
}
class SanitasiTeks {
  +sanitasiTeks(nilai) string
}
class SanitasiHtml {
  +sanitasiHtml(teks) string
  +TAG_DIIZINKAN list
}
class DbPool {
  +query(sql, params)
  +cekKoneksiDatabase()
}
class ValidasiKlien {
  +validasiFormKonten(data) List~string~
}
class StubDb {
  +panggilan List
  +selesai()
}
class ServerUji {
  +jalankanServer()
  +kirimJson(base, path, body)
}
class BentukRespons {
  +periksaBentukRespons(body, status) List~string~
}
AiRoutes --> AiController : memanggil handler
ProdukRoutes --> ProdukController : memanggil handler
AiController --> AiValidator : memvalidasi dan menormalisasi
AiController --> AiService : membuat konten
AiController --> DbPool : membaca dan menyimpan
AiController --> Redaksi : mencatat error tersamar
ProdukController --> DbPool : membaca produk
PratinjauController --> SanitasiTeks : bersihkan judul
PratinjauController --> EscapeHtml : escape judul
PratinjauController --> SanitasiHtml : deskripsi aman
ValidasiKlien ..> AiValidator : aturan sama
KeamananHeader ..> PratinjauController : header untuk semua respons
ErrorHandler --> Redaksi : pesan umum
StubDb --> DbPool : menggantikan query
BentukRespons ..> AiController : memeriksa bentuk respons
Produk "1" --> "0..*" KontenAI : menghasilkan
```

## S2. Component diagram

Browser, lapisan middleware, controller, utilitas keamanan, MySQL, layanan AI, dan lapisan pengujian.

```mermaid
flowchart LR
  subgraph BROWSER["Browser (klien)"]
    HTML["index.html tanpa skrip inline"]
    VK["js/validasi-klien.js"]
    JS["app.js (textContent, Fetch API)"]
  end
  subgraph SERVER["Server Node.js + Express"]
    MW["keamananHeader (CSP, nosniff, DENY)"]
    CORS["cors (CORS_ORIGIN)"]
    BODY["express.json (maks 100 KB)"]
    APP["app.js"]
    RP["routes/produkRoutes.js"]
    RA["routes/aiRoutes.js"]
    CP["controllers/produkController.js"]
    CA["controllers/aiController.js"]
    CPR["controllers/pratinjauController.js"]
    VA["validators/aiValidator.js"]
    SA["services/aiService.js"]
    UT["utils: escapeHtml, sanitasi, sanitizeHtml, redaksi"]
    EH["middleware/errorHandler.js"]
    DB["config/db.js (pool)"]
  end
  subgraph DATA["Basis data"]
    MYSQL[("MySQL: produk, kategori, konten_ai")]
  end
  subgraph EXT["Layanan AI eksternal (opsional)"]
    LLM["Gemini atau OpenAI API"]
  end
  subgraph TESTS["Pengujian (node:test)"]
    TST["tests: unit, api, skenario, integrasi, keamanan"]
    STUB["helpers/stub-db.js (database tiruan)"]
  end
  JS --> VK
  JS -- "HTTP + JSON" --> MW
  MW --> CORS --> BODY --> APP
  APP --> RP --> CP
  APP --> RA --> CA
  APP --> CPR
  CA --> VA
  CA --> SA
  CA --> DB
  CA --> UT
  CP --> DB
  CPR --> UT
  APP -. "error" .-> EH
  EH --> UT
  DB --> MYSQL
  SA -. "HTTPS, bila AI_PROVIDER bukan mock" .-> LLM
  TST -- "HTTP ke port acak" --> APP
  TST --> STUB
  STUB -. "menggantikan pool.query" .-> DB
```

## S3. Package diagram

Pembagian folder `src/` dan ketergantungan antarmodul, termasuk `middleware/`, `utils/`, dan `tests/keamanan/`.

```mermaid
flowchart TB
  subgraph PPUB["public/"]
    P1["index.html, app.js, style.css"]
    P2["js/validasi-klien.js"]
  end
  subgraph PRT["routes/"]
    P3["produkRoutes.js, aiRoutes.js"]
  end
  subgraph PCT["controllers/"]
    P4["produkController.js, aiController.js, pratinjauController.js"]
  end
  subgraph PMW["middleware/"]
    P9["keamananHeader.js, errorHandler.js"]
  end
  subgraph PUT["utils/"]
    P10["escapeHtml.js, sanitasi.js, sanitizeHtml.js, redaksi.js"]
  end
  subgraph PVA["validators/ dan services/"]
    P5["aiValidator.js, aiService.js"]
  end
  subgraph PCF["config/ dan database/"]
    P6["db.js, schema.sql"]
  end
  subgraph PTS["tests/"]
    P7["unit, api, skenario, integrasi, keamanan, helpers"]
  end
  subgraph PSC["scripts/"]
    P8["ringkas-hasil.js"]
  end
  PPUB -. "HTTP /api dan /pratinjau" .-> PMW
  PMW --> PRT
  PRT --> PCT
  PCT --> PVA
  PCT --> PCF
  PCT --> PUT
  PMW --> PUT
  PTS --> PVA
  PTS --> PCT
  PTS --> PMW
  PTS --> PUT
  PSC -. "membaca keluaran TAP" .-> PTS
```

## S4. Deployment diagram

Node tempat setiap bagian berjalan: browser, server Node.js 18.2 ke atas, MySQL, layanan AI, dan lingkungan uji.

```mermaid
flowchart LR
  subgraph N1["Perangkat klien (laptop atau ponsel)"]
    BR["Browser menjalankan index.html dengan CSP"]
  end
  subgraph N2["Server pengembang (localhost)"]
    NODE["Node.js 18.2 atau lebih baru dengan Express, port 3000"]
    ENV[".env (secret lokal, tidak diunggah)"]
  end
  subgraph N3["Server basis data"]
    DBMS[("MySQL 8, port 3306")]
  end
  subgraph N4["Layanan AI eksternal"]
    LLM["Gemini atau OpenAI, HTTPS"]
  end
  subgraph N5["Lingkungan pengujian"]
    TEST["npm test dan npm run test:keamanan tanpa MySQL"]
    TESTDB["npm run test:integrasi dengan INTEGRASI_DB=1"]
  end
  BR -- "HTTP :3000 JSON" --> NODE
  NODE -- "TCP :3306" --> DBMS
  NODE -. "membaca" .-> ENV
  NODE -. "HTTPS, bila AI_PROVIDER bukan mock" .-> LLM
  TEST -. "tes tanpa database" .-> NODE
  TESTDB -. "tes dengan database" .-> DBMS
```

## Catatan

- Nama kelas dan fungsi mengikuti kode di `src/` Pertemuan 12.
- Diagram S2 dan S3 memuat `middleware/` dan `utils/` yang tidak ada di Pertemuan 11.
- Diagram S4 membedakan tes tanpa database dan tes integrasi dengan database.
- Use case dan component memakai sintaks flowchart karena Mermaid tidak memiliki tipe khusus untuk keduanya.
