const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
require('./config/prisma');
require('./config/cloudinary');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const { AppError } = require('./utils/appError');

const app = express();

/* ===== Middleware dasar ===== */
function originDiizinkan(origin) {
  if (!origin) return true; // curl / health probe internal
  const allowlist = [
    process.env.CLIENT_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean);
  if (allowlist.includes(origin)) return true;
  // izinkan semua preview deployment Vercel milik proyek (*.vercel.app)
  return /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin);
}

app.use(
  cors({
    origin(origin, cb) {
      if (originDiizinkan(origin)) return cb(null, true);
      return cb(new AppError('Origin tidak diizinkan oleh CORS.', 403));
    },
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

/* ===== Health check ===== */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'lapakgrup-po-server', timestamp: new Date().toISOString() });
});

/* ===== Routes ===== */
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

/* Info ringkas bila rewrite Vercel mengirim path alias fungsi */
app.use(['/api', '/api/index', '/index'], (req, res, next) => {
  if (req.method === 'GET' && req.originalUrl === '/api') {
    return res.json({
      status: 'ok',
      service: 'lapakgrup-po-server',
      hint: 'Gunakan /api/health, /api/products, /api/auth/*, /api/products/*',
    });
  }
  next();
});

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
});

/* ===== Global error handler ===== */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || (err && err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
  const message =
    err.isOperational || err.statusCode
      ? err.message
      : 'Terjadi kesalahan pada server. Silakan coba lagi.';

  if (process.env.NODE_ENV !== 'production' && !err.isOperational) {
    console.error(err);
  }

  res
    .status(status)
    .json({ message, error: process.env.NODE_ENV === 'production' ? undefined : String(err.message) });
});

/* Export app untuk serverless (Vercel api/index.js) dan untuk pengujian */
module.exports = app;

/* Jalankan HTTP server hanya di lingkungan lokal (bukan Vercel/production) */
if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
  const PORT = Number(process.env.PORT) || 5000;
  app.listen(PORT, () => {
    console.log(`LapakGrup.PO server berjalan di http://localhost:${PORT}`);
  });
}
