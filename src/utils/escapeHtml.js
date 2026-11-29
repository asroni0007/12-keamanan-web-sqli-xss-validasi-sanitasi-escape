// Mengubah karakter berbahaya HTML menjadi entitas agar tidak dijalankan browser.
// Dipakai setiap kali teks dari pengguna atau database ditampilkan sebagai HTML.
function escapeHtml(teks) {
  return String(teks ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = { escapeHtml };
