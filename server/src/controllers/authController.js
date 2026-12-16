const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { normalizeWhatsappNumber, isValidWhatsappNumber } = require('../utils/whatsapp');

const PUBLIC_USER_FIELDS = { id: true, name: true, email: true, shopName: true, whatsappNumber: true };

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

function requireFields(body, fields) {
  const missing = fields.filter((f) => !String(body[f] ?? '').trim());
  if (missing.length > 0) {
    throw new AppError('Field wajib diisi: ' + missing.join(', '), 400);
  }
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, shopName, whatsappNumber } = req.body;

  requireFields(req.body, ['name', 'email', 'password', 'shopName', 'whatsappNumber']);
  if (password.length < 6) {
    throw new AppError('Password minimal 6 karakter.', 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError('Format email tidak valid.', 400);
  }

  const normalizedWa = normalizeWhatsappNumber(whatsappNumber);
  if (!isValidWhatsappNumber(normalizedWa)) {
    throw new AppError('Nomor WhatsApp tidak valid. Contoh format: 081234567890 atau 6281234567890.', 400);
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new AppError('Email sudah terdaftar.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase(),
      password: passwordHash,
      shopName: shopName.trim(),
      whatsappNumber: normalizedWa,
    },
    select: PUBLIC_USER_FIELDS,
  });

  res.status(201).json({
    message: 'Registrasi pelapak berhasil.',
    data: { user, token: signToken(user) },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  requireFields(req.body, ['email', 'password']);

  const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
  if (!user) {
    throw new AppError('Email atau password salah.', 401);
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new AppError('Email atau password salah.', 401);
  }

  res.json({
    message: 'Login berhasil.',
    data: {
      token: signToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        shopName: user.shopName,
        whatsappNumber: user.whatsappNumber,
      },
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    message: 'Profil pelapak.',
    data: { user: req.user },
  });
});

module.exports = { register, login, getMe };
