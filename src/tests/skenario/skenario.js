// Daftar test scenario untuk POST /api/ai/generate-konten.
// Setiap skenario punya input, kondisi database tiruan, dan hasil yang diharapkan.
const produkBrownies = { id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' };

const skenario = [
  {
    id: 'TS-01', jenis: 'positif', judul: 'Input lengkap dan produk ada',
    body: { produk_id: 1, gaya: 'ramah', kanal: 'Instagram' },
    db: { produk: [produkBrownies] },
    harapan: { status: 200, sukses: true, provider: 'mock' }
  },
  {
    id: 'TS-02', jenis: 'negatif', judul: 'produk_id kosong ditolak sebelum database',
    body: { gaya: 'ramah', kanal: 'Instagram' },
    db: { produk: [produkBrownies] },
    harapan: { status: 400, sukses: false, dbDipanggil: false }
  },
  {
    id: 'TS-03', jenis: 'negatif', judul: 'Gaya kurang dari 3 karakter',
    body: { produk_id: 1, gaya: 'ab', kanal: 'Instagram' },
    db: { produk: [produkBrownies] },
    harapan: { status: 400, sukses: false, dbDipanggil: false }
  },
  {
    id: 'TS-04', jenis: 'negatif', judul: 'Produk tidak ada di database',
    body: { produk_id: 9999, gaya: 'ramah', kanal: 'Instagram' },
    db: { produk: [] },
    harapan: { status: 404, sukses: false, dbDipanggil: true }
  },
  {
    id: 'TS-05', jenis: 'negatif', judul: 'Database gagal saat membaca produk',
    body: { produk_id: 1, gaya: 'ramah', kanal: 'Instagram' },
    db: { gagal: true },
    harapan: { status: 500, sukses: false, dbDipanggil: true }
  }
];

module.exports = { skenario };
