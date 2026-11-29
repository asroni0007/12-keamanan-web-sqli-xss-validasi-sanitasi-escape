# Rubrik Penilaian: Keamanan Dasar Aplikasi Web (Pertemuan 12)

| Komponen | Bobot | Kriteria Utama |
|---|---:|---|
| Tes SQL Injection | 25 | Payload minimal lima jenis; bukti database tidak tersentuh; query berparameter dijelaskan |
| Tes XSS dan output | 25 | Payload XSS minimal tiga jenis; bukti textContent atau CSP; tes statis dijelaskan |
| Validasi dan sanitasi | 20 | Aturan tipe, panjang, dan sanitasi dijelaskan dengan contoh; perbedaan validasi dan sanitasi jelas |
| API key dan error | 15 | Tidak ada rahasia di respons, log, atau repository; penjelasan `.gitignore` dan `.env.example` |
| Analisis temuan | 15 | Minimal empat temuan dengan kondisi, bukti, perbaikan, dan tes |

## Skala Nilai

| Predikat | Rentang |
|---|---|
| Sangat baik | 90 sampai 100 |
| Baik | 80 sampai 89 |
| Cukup | 70 sampai 79 |
| Kurang | di bawah 70 |
