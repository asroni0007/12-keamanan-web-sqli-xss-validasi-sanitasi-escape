// Menjalankan setiap test scenario dari skenario.js terhadap API dengan database tiruan.
require('../helpers/lingkungan');
const test = require('node:test');
const assert = require('node:assert/strict');
const { jalankanServer, kirimJson } = require('../helpers/server-uji');
const { pasangDatabaseTiruan } = require('../helpers/stub-db');
const { periksaBentukRespons } = require('../helpers/bentuk-respons');
const { skenario } = require('./skenario');

let server;
test.before(async () => { server = await jalankanServer(); });
test.after(async () => { await server.tutup(); });

for (const s of skenario) {
  test(`${s.id} (${s.jenis}): ${s.judul}`, async () => {
    const db = pasangDatabaseTiruan(s.db);
    try {
      const res = await kirimJson(server.base, '/api/ai/generate-konten', s.body);
      assert.equal(res.status, s.harapan.status, `status HTTP untuk ${s.id}`);
      assert.deepEqual(periksaBentukRespons(res.body, res.status), []);
      assert.equal(res.body.sukses, s.harapan.sukses);
      if (s.harapan.provider) assert.equal(res.body.provider, s.harapan.provider);
      if ('dbDipanggil' in s.harapan) {
        assert.equal(db.panggilan.length > 0, s.harapan.dbDipanggil, 'pemanggilan database');
      }
    } finally {
      db.selesai();
    }
  });
}
