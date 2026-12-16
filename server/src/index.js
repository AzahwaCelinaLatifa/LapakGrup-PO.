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
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      // izinkan request tanpa origin (curl / health check Render)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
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

  res.status(status).json({ message, error: process.env.NODE_ENV === 'production' ? undefined : String(err.message) });
});

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log(`LapakGrup.PO server berjalan di http://localhost:${PORT}`);
});

module.exports = { app, server };
