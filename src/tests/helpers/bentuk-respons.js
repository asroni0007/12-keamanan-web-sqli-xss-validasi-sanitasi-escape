// Memeriksa bentuk JSON respons API. Mengembalikan daftar pelanggaran (kosong = sesuai).
function periksaBentukRespons(body, status) {
  const salah = [];
  if (typeof body !== 'object' || body === null) {
    return ['body harus berupa objek JSON'];
  }
  if (typeof body.sukses !== 'boolean') {
    salah.push('field sukses harus boolean');
  }
  if (typeof body.pesan !== 'string' || body.pesan.length === 0) {
    salah.push('field pesan harus string tidak kosong');
  }
  if (status >= 200 && status < 300) {
    if (body.sukses !== true) salah.push('sukses harus true pada status 2xx');
  } else {
    if (body.sukses !== false) salah.push('sukses harus false pada status 4xx/5xx');
    if (status === 400 && !Array.isArray(body.detail)) {
      salah.push('detail harus berupa array pada status 400');
    }
  }
  return salah;
}

module.exports = { periksaBentukRespons };
