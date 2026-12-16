const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

const uns = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=80`;

async function main() {
  console.log('Membersihkan data lama...');
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  console.log('Membuat akun pelapak contoh...');
  const warung = await prisma.user.create({
    data: {
      name: 'Bu Ratna',
      email: 'dapur@lapakgrup.id',
      password: passwordHash,
      shopName: 'Dapur Ratna',
      whatsappNumber: '6281110002001',
    },
  });

  const toko = await prisma.user.create({
    data: {
      name: 'Pak Dedi',
      email: 'rumah@lapakgrup.id',
      password: passwordHash,
      shopName: 'Rumah Perlengkapan Dedi',
      whatsappNumber: '6281110002002',
    },
  });

  const fresh = [
    { name: 'Regular / Utuh', extraPrice: 0 },
    { name: 'Kupas & Potong', extraPrice: 3000 },
    { name: 'Box Hampers', extraPrice: 8000 },
  ];
  const drink = [
    { name: 'Normal', extraPrice: 0 },
    { name: 'Dingin / Es', extraPrice: 2000 },
    { name: 'Extra Ukuran', extraPrice: 5000 },
  ];
  const cooked = [
    { name: 'Original', extraPrice: 0 },
    { name: 'Extra Bumbu', extraPrice: 3000 },
    { name: 'Porsi Jumbo', extraPrice: 7000 },
  ];

  console.log('Menanam produk PO contoh...');
  await prisma.product.createMany({
    data: [
      {
        sellerId: warung.id,
        title: 'Pizza Frozen Mozarella Keju Leleh',
        category: 'makanan',
        price: 92000,
        imageUrl: uns('1565299624946-b28f40a0ae38'),
        poPeriod: '16-18 Des 2026',
        readyDate: 'Sabtu, 20 Des 2026',
        stock: 24,
        waClickCount: 12,
      },
      {
        sellerId: warung.id,
        title: 'Pancake Sisir Sirup Madu',
        category: 'makanan',
        price: 45000,
        imageUrl: uns('1567620905732-2d1ec7ab7445'),
        poPeriod: '17-19 Des 2026',
        readyDate: 'Minggu, 21 Des 2026',
        stock: 30,
        waClickCount: 8,
      },
      {
        sellerId: warung.id,
        title: 'Salad Bowl Sayur Segar Premium',
        category: 'makanan',
        price: 38000,
        imageUrl: uns('1546069901-ba9599a7e63c'),
        poPeriod: '16-18 Des 2026',
        readyDate: 'Sabtu, 20 Des 2026',
        stock: 0,
        waClickCount: 21,
      },
      {
        sellerId: warung.id,
        title: 'Apel Fuji Premium 1 Kg',
        category: 'buah-segar',
        price: 32000,
        imageUrl: uns('1560806887-1e4cd0b6cbd6'),
        poPeriod: '17-19 Des 2026',
        readyDate: 'Sabtu, 20 Des 2026',
        stock: 40,
        waClickCount: 15,
      },
      {
        sellerId: warung.id,
        title: 'Stroberi Segar Fresh 500 Gram',
        category: 'buah-segar',
        price: 28000,
        imageUrl: uns('1464965911861-746a04b4bca6'),
        poPeriod: '18-20 Des 2026',
        readyDate: 'Minggu, 21 Des 2026',
        stock: 18,
        waClickCount: 9,
      },
      {
        sellerId: warung.id,
        title: 'Kopi Arabika Cold Brew Botol',
        category: 'minuman',
        price: 55000,
        imageUrl: uns('1509042239860-f550ce710b93'),
        poPeriod: '16-18 Des 2026',
        readyDate: 'Sabtu, 20 Des 2026',
        stock: 26,
        waClickCount: 17,
      },
      {
        sellerId: warung.id,
        title: 'Susu Sapi Segar Pasteurisasi 1 Liter',
        category: 'minuman',
        price: 24000,
        imageUrl: uns('1563636619-e9143da7973b'),
        poPeriod: '17-19 Des 2026',
        readyDate: 'Minggu, 21 Des 2026',
        stock: 12,
        waClickCount: 6,
      },
      {
        sellerId: toko.id,
        title: 'Jam Tangan Minimalis Sehari-hari',
        category: 'perlengkapan-harian',
        price: 185000,
        imageUrl: uns('1523275335684-37898b6baf30'),
        poPeriod: '16-18 Des 2026',
        readyDate: 'Sabtu, 20 Des 2026',
        stock: 7,
        waClickCount: 11,
      },
    ],
  });

  const products = await prisma.product.findMany();

  const variantsByTitle = {
    'Pizza Frozen Mozarella Keju Leleh': cooked,
    'Pancake Sisir Sirup Madu': [
      { name: 'Original', extraPrice: 0 },
      { name: 'Extra Keju', extraPrice: 5000 },
      { name: 'Extra Madu', extraPrice: 3000 },
    ],
    'Salad Bowl Sayur Segar Premium': fresh,
    'Apel Fuji Premium 1 Kg': fresh,
    'Stroberi Segar Fresh 500 Gram': fresh,
    'Kopi Arabika Cold Brew Botol': drink,
    'Susu Sapi Segar Pasteurisasi 1 Liter': drink,
  };

  for (const product of products) {
    const variants = variantsByTitle[product.title];
    if (!variants) continue;
    await prisma.productVariant.createMany({
      data: variants.map((v) => ({ ...v, productId: product.id })),
    });
  }

  console.log('Seed selesai.');
  console.log('  Pelapak 1: dapur@lapakgrup.id / password123 (makanan, buah, minuman)');
  console.log('  Pelapak 2: rumah@lapakgrup.id  / password123 (perlengkapan harian)');
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
