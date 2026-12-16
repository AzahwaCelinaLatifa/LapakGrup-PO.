const prisma = require('../config/prisma');
const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { resolveProductImage } = require('../config/cloudinary');

const PRODUCT_INCLUDE = {
  seller: { select: { id: true, shopName: true, whatsappNumber: true } },
  variants: true,
};

function toInt(value, fallback = null) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function parseVariants(raw) {
  if (raw === undefined || raw === null) return undefined;
  let list = raw;
  if (typeof list === 'string') {
    try {
      list = JSON.parse(list);
    } catch (err) {
      throw new AppError('Field "variants" harus berupa array JSON yang valid.', 400);
    }
  }
  if (!Array.isArray(list)) {
    throw new AppError('Field "variants" harus berupa array of { name, extraPrice }.', 400);
  }
  return list.map((v) => ({
    name: String(v && v.name).trim(),
    extraPrice: toInt(v && v.extraPrice, 0) || 0,
  })).filter((v) => v.name !== '');
}

/* ============ PUBLIC ============ */

const getAllProducts = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const where = {};

  if (typeof search === 'string' && search.trim() !== '') {
    const q = search.trim();
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { seller: { shopName: { contains: q, mode: 'insensitive' } } },
    ];
  }
  if (typeof category === 'string' && category.trim() !== '' && category !== 'Semua Kategori') {
    const normalized = category.trim().toLowerCase().replace(/\s+/g, '-');
    where.category = { equals: normalized, mode: 'insensitive' };
  }

  const products = await prisma.product.findMany({
    where,
    include: PRODUCT_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

  res.json({ message: 'Etalase produk PO.', data: { total: products.length, products } });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    include: PRODUCT_INCLUDE,
  });
  if (!product) throw new AppError('Produk tidak ditemukan.', 404);
  res.json({ message: 'Detail produk.', data: { product } });
});

const getAllCategories = asyncHandler(async (req, res) => {
  const rows = await prisma.product.groupBy({
    by: ['category'],
    _count: { _all: true },
  });
  const categories = rows
    .map((r) => ({ category: r.category, total: r._count._all }))
    .sort((a, b) => a.category.localeCompare(b.category));
  res.json({ message: 'Daftar kategori.', data: { categories } });
});

const trackWaClick = asyncHandler(async (req, res) => {
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: { waClickCount: { increment: 1 } },
    select: { id: true, waClickCount: true },
  }).catch(() => null);

  if (!product) throw new AppError('Produk tidak ditemukan.', 404);

  res.json({ message: 'Klik WhatsApp tercatat.', data: { product } });
});

/* ============ PROTECTED (PELAPAK) ============ */

const getMyProducts = asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({
    where: { sellerId: req.user.id },
    include: { variants: true },
    orderBy: { createdAt: 'desc' },
  });

  const stats = {
    totalProducts: products.length,
    outOfStockCount: products.filter((p) => p.stock === 0).length,
    totalWaClicks: products.reduce((sum, p) => sum + p.waClickCount, 0),
  };

  res.json({ message: 'Daftar produk milik pelapak.', data: { products, stats } });
});

const createProduct = asyncHandler(async (req, res) => {
  const { title, category, price, poPeriod, readyDate, stock, imageUrl, variants } = req.body;

  if (!String(title ?? '').trim()) throw new AppError('Field "title" wajib diisi.', 400);
  if (!String(category ?? '').trim()) throw new AppError('Field "category" wajib diisi.', 400);
  const priceIdr = toInt(price, null);
  if (priceIdr === null || priceIdr < 0) {
    throw new AppError('Field "price" harus berupa angka Rupiah >= 0.', 400);
  }
  if (!String(poPeriod ?? '').trim()) throw new AppError('Field "poPeriod" wajib diisi (contoh: "16-18 Des 2026").', 400);
  if (!String(readyDate ?? '').trim()) throw new AppError('Field "readyDate" wajib diisi (contoh: "Sabtu, 20 Des 2026").', 400);

  const resolvedImage = await resolveProductImage({ file: req.file, imageUrl });
  if (!resolvedImage) {
    throw new AppError('Produk membutuhkan gambar: kirim file "image" atau field "imageUrl".', 400);
  }

  const variantList = parseVariants(variants) || [];

  const product = await prisma.product.create({
    data: {
      sellerId: req.user.id,
      title: String(title).trim(),
      category: String(category).trim().toLowerCase().replace(/\s+/g, '-'),
      price: priceIdr,
      imageUrl: resolvedImage,
      poPeriod: String(poPeriod).trim(),
      readyDate: String(readyDate).trim(),
      stock: Math.max(0, toInt(stock, 10)),
      variants: { create: variantList },
    },
    include: PRODUCT_INCLUDE,
  });

  res.status(201).json({ message: 'Produk berhasil dibuat.', data: { product } });
});

async function findOwnedProductOr403(id, userId) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError('Produk tidak ditemukan.', 404);
  if (product.sellerId !== userId) {
    throw new AppError('Forbidden: produk ini bukan milik akun kamu.', 403);
  }
  return product;
}

const updateProduct = asyncHandler(async (req, res) => {
  const existing = await findOwnedProductOr403(req.params.id, req.user.id);
  const { title, category, price, poPeriod, readyDate, stock, imageUrl, variants } = req.body;

  const data = {};
  if (title !== undefined) data.title = String(title).trim();
  if (category !== undefined && String(category).trim() !== '') {
    data.category = String(category).trim().toLowerCase().replace(/\s+/g, '-');
  }
  const priceIdr = price !== undefined ? toInt(price, null) : undefined;
  if (priceIdr !== undefined) {
    if (priceIdr === null || priceIdr < 0) throw new AppError('Field "price" harus >= 0.', 400);
    data.price = priceIdr;
  }
  if (poPeriod !== undefined) data.poPeriod = String(poPeriod).trim();
  if (readyDate !== undefined) data.readyDate = String(readyDate).trim();
  if (stock !== undefined) data.stock = Math.max(0, toInt(stock, existing.stock));

  const resolvedImage = await resolveProductImage({ file: req.file, imageUrl });
  if (resolvedImage) data.imageUrl = resolvedImage;

  const variantList = parseVariants(variants);

  const product = await prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({ where: { id: existing.id }, data });

    if (variantList !== undefined) {
      await tx.productVariant.deleteMany({ where: { productId: existing.id } });
      if (variantList.length > 0) {
        await tx.productVariant.createMany({
          data: variantList.map((v) => ({ ...v, productId: existing.id })),
        });
      }
    }

    return tx.product.findUnique({ where: { id: existing.id }, include: PRODUCT_INCLUDE });
  });

  res.json({ message: 'Produk berhasil diperbarui.', data: { product } });
});

const updateProductStock = asyncHandler(async (req, res) => {
  const existing = await findOwnedProductOr403(req.params.id, req.user.id);
  const stock = toInt(req.body.stock, null);
  if (stock === null || stock < 0) {
    throw new AppError('Field "stock" harus berupa angka >= 0 (0 berarti Stok Habis).', 400);
  }
  const product = await prisma.product.update({
    where: { id: existing.id },
    data: { stock },
    select: { id: true, stock: true, waClickCount: true },
  });
  res.json({ message: 'Stok produk diperbarui.', data: { product } });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const existing = await findOwnedProductOr403(req.params.id, req.user.id);
  await prisma.product.delete({ where: { id: existing.id } });
  res.json({ message: 'Produk berhasil dihapus.', data: { id: existing.id } });
});

module.exports = {
  getAllProducts,
  getProductById,
  getAllCategories,
  trackWaClick,
  getMyProducts,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
};
