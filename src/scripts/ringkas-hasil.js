#!/usr/bin/env node
// Mengubah keluaran TAP dari node:test menjadi tabel Markdown ringkas.
// Pemakaian: node --test --test-reporter=tap | node scripts/ringkas-hasil.js > hasil-pengujian.md

function ringkasTap(teks) {
  const hasil = [];
  for (const baris of teks.split(/\r?\n/)) {
    const m = baris.match(/^\s*(ok|not ok) \d+ - (.+?)(\s+# SKIP.*)?$/);
    if (!m) continue;
    const nama = m[2].trim();
    if (/\.(c|m)?js$/.test(nama)) continue; // baris ringkasan berkas, bukan tes
    const dilewati = Boolean(m[3]);
    const status = dilewati ? 'Dilewati' : (m[1] === 'ok' ? 'Lulus' : 'Gagal');
    hasil.push({ nama, status });
  }
  const hitung = s => hasil.filter(h => h.status === s).length;
  return { hasil, lulus: hitung('Lulus'), gagal: hitung('Gagal'), dilewati: hitung('Dilewati') };
}

function buatMarkdown({ hasil, lulus, gagal, dilewati }) {
  const baris = [
    '# Hasil Pengujian', '',
    `Ringkasan: ${lulus} lulus, ${gagal} gagal, ${dilewati} dilewati dari ${hasil.length} tes.`, '',
    '| No | Nama tes | Status |', '|---:|---|---|'
  ];
  hasil.forEach((h, i) => baris.push(`| ${i + 1} | ${h.nama} | ${h.status} |`));
  baris.push('', 'Analisis: untuk setiap tes Gagal, tulis penyebab dan perbaikan pada laporan.');
  return baris.join('\n') + '\n';
}

if (require.main === module) {
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', potongan => { data += potongan; });
  process.stdin.on('end', () => process.stdout.write(buatMarkdown(ringkasTap(data))));
}

module.exports = { ringkasTap, buatMarkdown };
