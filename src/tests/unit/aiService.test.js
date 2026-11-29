const test = require('node:test');
const assert = require('node:assert/strict');
const { buatPromptKontenProduk, generateKontenProduk } = require('../../services/aiService');

const produkContoh = {
  nama: 'Brownies Mini Cokelat',
  kategori: 'Kuliner',
  harga: 18000,
  stok: 25,
  target_pasar: 'mahasiswa dan pekerja muda',
  deskripsi: 'Brownies ukuran mini.'
};

// Menjalankan fungsi dengan variabel lingkungan sementara, lalu mengembalikannya seperti semula.
async function denganEnv(nilai, fungsi) {
  const simpan = { ...process.env };
  Object.assign(process.env, nilai);
  try {
    return await fungsi();
  } finally {
    for (const k of Object.keys(nilai)) {
      if (simpan[k] === undefined) delete process.env[k];
      else process.env[k] = simpan[k];
    }
  }
}

test('prompt memuat nama produk, kanal, dan gaya', () => {
  const prompt = buatPromptKontenProduk({ produk: produkContoh, gaya: 'ramah', kanal: 'Instagram' });
  assert.match(prompt, /Brownies Mini Cokelat/);
  assert.match(prompt, /kanal Instagram/);
  assert.match(prompt, /gaya ramah/);
});

test('prompt memakai target pasar default jika kosong', () => {
  const prompt = buatPromptKontenProduk({ produk: { ...produkContoh, target_pasar: '' }, gaya: 'ramah', kanal: 'WhatsApp' });
  assert.match(prompt, /Target pasar: pelanggan umum/);
});

test('provider mock menghasilkan empat bagian output dan nama produk', async () => {
  const hasil = await denganEnv({ AI_PROVIDER: 'mock' }, () =>
    generateKontenProduk({ produk: produkContoh, gaya: 'ramah', kanal: 'Instagram' }));
  assert.equal(hasil.provider, 'mock');
  for (const bagian of ['Judul:', 'Caption:', 'Hashtag:', 'Ide Visual:']) {
    assert.ok(hasil.hasil.includes(bagian), `bagian ${bagian} hilang`);
  }
  assert.ok(hasil.hasil.includes('Brownies Mini Cokelat'));
});

test('provider mock juga dipakai bila AI_PROVIDER tidak diisi', async () => {
  const hasil = await denganEnv({ AI_PROVIDER: undefined }, () =>
    generateKontenProduk({ produk: produkContoh, gaya: 'lucu', kanal: 'marketplace' }));
  assert.equal(hasil.provider, 'mock');
});

test('gemini tanpa API key menolak dengan pesan yang jelas', async () => {
  await denganEnv({ AI_PROVIDER: 'gemini', GEMINI_API_KEY: '' }, async () => {
    await assert.rejects(
      () => generateKontenProduk({ produk: produkContoh, gaya: 'ramah', kanal: 'Instagram' }),
      /GEMINI_API_KEY belum diisi/
    );
  });
});

test('openai tanpa API key menolak dengan pesan yang jelas', async () => {
  await denganEnv({ AI_PROVIDER: 'openai', OPENAI_API_KEY: '' }, async () => {
    await assert.rejects(
      () => generateKontenProduk({ produk: produkContoh, gaya: 'ramah', kanal: 'Instagram' }),
      /OPENAI_API_KEY belum diisi/
    );
  });
});
