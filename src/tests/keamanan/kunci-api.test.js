// Uji kebocoran rahasia: API key dan password database tidak boleh muncul di respons atau file yang dibagikan.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');
const { pool } = require('../../config/db');
const { redaksiRahasia } = require('../../utils/redaksi');

const KUNCI_UJI = 'AIzaSyKUNCI_UJI_0123456789abcd';
const PASSWORD_UJI = 'rahasia-uji-123';
const produk = [{ id: 1, nama: 'Brownies Mini Cokelat', harga: 18000, stok: 25, target_pasar: 'mahasiswa', deskripsi: 'Brownies mini.' }];

let server;
const simpanEnv = { gemini: process.env.GEMINI_API_KEY, password: process.env.DB_PASSWORD };
test.before(async () => {
  process.env.GEMINI_API_KEY = KUNCI_UJI;
  process.env.DB_PASSWORD = PASSWORD_UJI;
  server = await jalankanServer();
});
test.after(async () => {
  await server.tutup();
  process.env.GEMINI_API_KEY = simpanEnv.gemini;
  process.env.DB_PASSWORD = simpanEnv.password;
});

test('redaksiRahasia menyamarkan API key dan password dari teks error', () => {
  const teks = `gagal dengan kunci ${KUNCI_UJI} dan password ${PASSWORD_UJI}`;
  const hasil = redaksiRahasia(teks);
  assert.equal(hasil.includes(KUNCI_UJI), false);
  assert.equal(hasil.includes(PASSWORD_UJI), false);
  assert.match(hasil, /\[DISEMBUNYIKAN\]/);
});

test('respons sukses tidak memuat nilai API key', async () => {
  const db = pasangDatabaseTiruan({ produk });
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 200);
    assert.equal(JSON.stringify(res.body).includes(KUNCI_UJI), false);
  } finally { db.selesai(); }
});

test('error database yang memuat password tidak dikirim ke klien', async () => {
  const asli = pool.query;
  pool.query = async () => { throw new Error(`ER_ACCESS_DENIED: password ${PASSWORD_UJI} salah`); };
  try {
    const res = await kirimJson(server.base, '/api/ai/generate-konten', { produk_id: 1, gaya: 'ramah', kanal: 'Instagram' });
    assert.equal(res.status, 500);
    const teks = JSON.stringify(res.body);
    assert.equal(teks.includes(PASSWORD_UJI), false);
    assert.equal(teks.includes('ER_ACCESS_DENIED'), false);
  } finally { pool.query = asli; }
});

test('.env.example tidak memuat nilai rahasia sungguhan', () => {
  const isi = fs.readFileSync(path.join(__dirname, '../../.env.example'), 'utf8');
  for (const nama of ['DB_PASSWORD', 'GEMINI_API_KEY', 'OPENAI_API_KEY']) {
    const baris = isi.split(/\r?\n/).find(b => b.startsWith(nama + '='));
    assert.ok(baris !== undefined, `${nama} harus ada di .env.example`);
    assert.equal(baris.slice(nama.length + 1).trim(), '', `${nama} harus kosong`);
  }
});

test('.gitignore melindungi file .env dari commit', () => {
  const isi = fs.readFileSync(path.join(__dirname, '../../.gitignore'), 'utf8');
  assert.match(isi, /^\.env$/m);
  assert.match(isi, /^node_modules\/$/m);
});
