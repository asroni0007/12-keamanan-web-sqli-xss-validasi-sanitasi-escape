// Menjalankan aplikasi di port acak untuk tes HTTP, lalu menutupnya.
const app = require('../../app');

async function jalankanServer() {
  const server = await new Promise(resolve => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    tutup: () => new Promise(resolve => server.close(resolve))
  };
}

async function kirimJson(base, path, body) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { status: res.status, body: await res.json(), headers: res.headers };
}

module.exports = { jalankanServer, kirimJson };
