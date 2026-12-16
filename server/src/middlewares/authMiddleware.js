const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');

function extractBearerToken(header) {
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token === '' ? null : token;
}

const requireAuth = asyncHandler(async (req, res, next) => {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    throw new AppError('Akses ditolak. Silakan login terlebih dahulu.', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new AppError('Token tidak valid atau sudah kedaluwarsa.', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true, shopName: true, whatsappNumber: true },
  });
  if (!user) {
    throw new AppError('Akun tidak ditemukan.', 401);
  }

  req.user = user;
  next();
});

module.exports = { requireAuth };
