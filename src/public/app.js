const produkSelect = document.querySelector('#produk');
const form = document.querySelector('#form-ai');
const hasilEl = document.querySelector('#hasil');
const providerEl = document.querySelector('#provider');

const gambarContainer =
  document.querySelector('#gambar-container');

const gambarAI =
  document.querySelector('#gambar-ai');

const downloadGambar =
  document.querySelector('#download-gambar');

async function loadProduk() {
  const response = await fetch('/api/produk');
  const result = await response.json();

  if (!result.sukses) {
    throw new Error(
      result.pesan || 'Gagal mengambil produk.'
    );
  }

  /*
   * Nama produk berasal dari database. Karena itu dimasukkan lewat
   * textContent, bukan innerHTML, supaya tag HTML di dalam nama tidak dijalankan.
   */
  produkSelect.replaceChildren();
  for (const item of result.data) {
    const option = document.createElement('option');
    option.value = String(item.id);
    option.textContent = `${item.nama} — ${item.kategori}`;
    produkSelect.appendChild(option);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const dataForm = Object.fromEntries(new FormData(form).entries());
  const errorKlien = validasiFormKonten(dataForm);

  if (errorKlien.length > 0) {
    hasilEl.textContent = 'Input belum valid:\n' + errorKlien.join('\n');
    return;
  }

  const button = form.querySelector('button');

  button.disabled = true;
  hasilEl.textContent =
    'Memproses prompt dan menunggu respons AI...';

  providerEl.textContent = 'Provider: -';

  /*
   * Sembunyikan gambar sebelumnya ketika proses baru dimulai.
   */
  if (gambarContainer && gambarAI) {
    gambarContainer.hidden = true;
    gambarAI.removeAttribute('src');
  }

  const payload = { ...dataForm };

  /*
   * Kirim produk_id sebagai angka, bukan teks.
   */
  payload.produk_id = Number(payload.produk_id);

  try {
    const response = await fetch(
      '/api/ai/generate-konten',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    const result = await response.json();

    if (!response.ok || !result.sukses) {
      throw new Error(
        (result.detail || [result.pesan]).join('\n')
      );
    }

    providerEl.textContent =
      `Provider: ${result.provider}`;

    hasilEl.textContent = result.hasil;

    /*
     * Menampilkan gambar dinamis dari respons backend.
     */
    /*
     * Hanya terima URL dari folder /generated/ di server sendiri.
     * URL lain (misalnya javascript: atau domain asing) diabaikan.
     */
    const urlGambar = String(result.gambar?.url || '');
    if (
      urlGambar.startsWith('/generated/') &&
      gambarContainer &&
      gambarAI
    ) {
      gambarAI.src = `${urlGambar}?t=${Date.now()}`;
      gambarContainer.hidden = false;

      if (downloadGambar) {
        downloadGambar.href = urlGambar;
      }
    }
  } catch (error) {
    hasilEl.textContent =
      `Terjadi kesalahan:\n${error.message}`;
  } finally {
    button.disabled = false;
  }
});

loadProduk().catch((error) => {
  hasilEl.textContent =
    `Gagal memuat produk: ${error.message}`;
});