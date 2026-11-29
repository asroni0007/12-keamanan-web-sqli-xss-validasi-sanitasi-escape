// Menambahkan header keamanan pada setiap respons.
// CSP membatasi skrip hanya dari server sendiri, sehingga skrip hasil XSS tidak berjalan.
const KEBIJAKAN_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'"
].join('; ');

function keamananHeader(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', KEBIJAKAN_CSP);
  next();
}

module.exports = { keamananHeader, KEBIJAKAN_CSP };
