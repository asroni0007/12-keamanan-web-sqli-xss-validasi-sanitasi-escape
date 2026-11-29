// Dipanggil pertama kali oleh setiap file tes. Menjamin tes memakai mode mock
// walaupun ada file .env dengan API key di komputer mahasiswa.
process.env.AI_PROVIDER = 'mock';
module.exports = {};
