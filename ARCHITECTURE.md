# LapakGrup.PO — Arsitektur Aplikasi Full-Stack

Dokumen ini adalah cetak biru (blueprint) sebelum implementasi. Versi prototipe statis
berbasis 1 file HTML + DummyJSON diarsipkan di `_prototype-static/` dan hanya menjadi
acuan identitas visual Neo-Brutalist (warna, border, shadow, tipografi) serta referensi
komponen UI saat membangun `client/`.

## 1. Konsep Produk

- **Mode Publik (tanpa login):** siapa pun dapat melihat etalase produk PO dari semua
  pelapak, mencari judul, memfilter kategori, memilih varian + jumlah beli, dan memesan
  lewat WhatsApp ke nomor milik pelapak pemilik produk (bukan nomor admin tunggal).
- **Mode Pelapak (wajib login):** registrasi akun, kelola lapak sendiri, upload produk
  dengan foto HD, atur Periode PO & tanggal Ready, atur opsi varian dinamis beserta
  harga tambahannya, toggle status `Open PO` / `Stok Habis`, dan lihat statistik jumlah
  klik tombol WhatsApp per produk. Pelapak yang login tetap dapat kembali ke etalase
  publik untuk memesan dari lapak lain (single account, dual mode).

## 2. Struktur Folder Monorepo

```
lapakgrup-po/
├── ARCHITECTURE.md
├── README.md
├── .gitignore
├── _prototype-static/          # arsip prototipe (acuan UI/styling saja)
│   ├── index.html
│   └── katalog.html
├── client/                     # React (Vite) + Tailwind + React Router + Lucide
│   ├── package.json
│   ├── vite.config.js           # proxy /api ke server lokal saat dev
│   ├── tailwind.config.js      # palet Neo-Brutalist: #FAF7F0, #18181B, #FACC15, dst.
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              # Router + layout umum
│       ├── api/axios.js         # instance axios + interceptor JWT
│       ├── context/AuthContext.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── ProductCard.jsx
│       │   ├── VariantPicker.jsx
│       │   ├── QuantityStepper.jsx
│       │   ├── ScheduleBox.jsx   # Periode PO + tanggal Ready
│       │   ├── SkeletonCard.jsx
│       │   └── ErrorState.jsx
│       └── pages/
│           ├── EtalasePage.jsx       # publik: daftar, search, filter kategori
│           ├── ProductDetailPage.jsx # publik: varian, jumlah, order WA
│           ├── LoginPage.jsx
│           ├── RegisterPage.jsx
│           └── seller/               # protected route (JWT)
│               ├── DashboardPage.jsx     # statistik klik WA per produk
│               ├── ProductFormPage.jsx  # create/edit produk + varian
│               └── ProductListPage.jsx
└── server/                     # Node.js + Express + Prisma + PostgreSQL
    ├── package.json
    ├── prisma/
    │   ├── schema.prisma
    │   └── migrations/
    ├── src/
    │   ├── index.js             # entry Express
    │   ├── app.js              # middleware + router mounting
    │   ├── config/env.js        # validasi environment variables
    │   ├── middlewares/
    │   │   ├── auth.js         # verify JWT, inject req.user
    │   │   ├── error.js        # central error handler
    │   │   └── upload.js       # Multer memory storage
    │   ├── routes/
    │   │   ├── auth.routes.js
    │   │   ├── products.routes.js
    │   │   └── stats.routes.js
    │   ├── controllers/
    │   │   ├── auth.controller.js
    │   │   ├── products.controller.js
    │   │   └── stats.controller.js
    │   ├── services/
    │   │   ├── cloudinary.service.js
    │   │   └── whatsapp.service.js   # bangun URL wa.me + encodeURIComponent
    │   └── utils/ (validators, helpers)
    └── .env.example
```

## 3. Skema Database (Prisma + PostgreSQL)

Relasi: satu `User` memiliki banyak `Product`; satu `Product` memiliki banyak
`ProductVariant` (opsi varian dinamis per produk, menggantikan daftar topping statis).

```prisma
model User {
  id           String    @id @default(uuid())
  name         String
  email        String    @unique
  phone        String    // nomor WhatsApp pelapak, format 62xxx
  passwordHash String
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  products     Product[]
}

model Product {
  id             String   @id @default(uuid())
  ownerId        String
  owner          User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  title          String
  description    String?   @db.Text
  category       String   // groceries, beauty, fragrances, dst. (label bebas pelapak)
  priceIdr       Int      // harga satuan dalam Rupiah penuh (tanpa desimal)
  stock          Int      @default(0) // 0 => tampil sebagai "Stok Habis"
  poStart        DateTime // awal Periode PO
  poEnd          DateTime // akhir Periode PO
  readyAt        DateTime // tanggal Ready / pengambilan
  imageUrl       String?  // hasil upload Cloudinary (foto HD)
  waClickCount   Int      @default(0) // statistik klik tombol WhatsApp
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  variants       ProductVariant[]
}

model ProductVariant {
  id          String   @id @default(uuid())
  productId   String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  label       String   // contoh: "Extra Keju", "Kupas & Potong", "Dingin / Es"
  extraPrice  Int      @default(0) // tambahan harga Rupiah
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
}
```

Catatan desain:

- Harga disimpan sebagai integer Rupiah (`priceIdr`, `extraPrice`), bukan hasil konversi
  kurs, karena produksi tidak lagi memakai DummyJSON.
- `stock = 0` direpresentasikan langsung sebagai status "Stok Habis"; tidak ada kolom
  status terpisah agar tidak ada dua sumber kebenaran.
- Total harga order dihitung client-side untuk pratinjau realtime:
  `(priceIdr + extraPriceVarian) * quantity`, dan disertakan pada teks pesan WhatsApp.
- `waClickCount` diinkremen lewat endpoint tracking setiap kali tombol order diklik.

## 4. REST API Endpoint

Semua respons JSON. Prefix global: `/api`. Autentikasi JWT pada header
`Authorization: Bearer <token>`.

### Publik (tanpa login)

| Method | Path | Fungsi |
| --- | --- | --- |
| GET | `/api/products` | Daftar semua produk publik; mendukung `?q=` (search judul), `?category=`, `?page=`, `?limit=` |
| GET | `/api/products/:id` | Detail satu produk beserta relasi `variants` + `owner` (nama lapak, nomor WA) |
| GET | `/api/products/categories` | Daftar kategori unik untuk dropdown filter |
| POST | `/api/auth/register` | Registrasi pelapak `{ name, email, phone, password }` (bcryptjs) |
| POST | `/api/auth/login` | Login `{ email, password }` → `{ token, user }` (JWT) |
| POST | `/api/products/:id/wa-click` | Tracking klik tombol WhatsApp (idempoten ringan per sesi) |

### Protected (JWT, pemilik data)

| Method | Path | Fungsi |
| --- | --- | --- |
| GET | `/api/auth/me` | Profil user yang sedang login |
| GET | `/api/seller/products` | Daftar produk milik user login |
| POST | `/api/seller/products` | Buat produk (multipart: foto via Multer → Cloudinary) |
| PUT | `/api/seller/products/:id` | Edit produk + replace varian (atomic) |
| DELETE | `/api/seller/products/:id` | Hapus produk milik user login |
| PATCH | `/api/seller/products/:id/stock` | Set stok / toggle Open PO vs Stok Habis |
| GET | `/api/seller/stats` | Statistik: jumlah produk, total klik WA, klik per produk |

Aturan otorisasi: semua route `/api/seller/*` memverifikasi JWT lalu memfilter data
berdasarkan `ownerId = req.user.id`, sehingga pelapak hanya bisa mengubah produknya sendiri.

## 5. Environment Variables

### `server/.env.example`

```
NODE_ENV=development
PORT=5000

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lapakgrup_po

JWT_SECRET=ganti-dengan-secret-acak-panjang
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CLIENT_ORIGIN=http://localhost:5173
```

### `client/.env.example`

```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_WA_DEFAULT_COUNTRY_CODE=62
```

Catatan: `CLIENT_ORIGIN` dipakai untuk CORS; saat produksi diisi URL domain Vercel client.
Kredensial Cloudinary hanya ada di server, tidak pernah bocor ke bundle client.

## 6. Rencana Tahap Implementasi (menunggu persetujuan)

- Tahap 1: scaffold `client/` (Vite React + Tailwind + Router + Lucide) dan `server/`
  (Express + Prisma + koneksi Postgres), migrasi schema awal.
- Tahap 2: auth (register/login/me) + protected route skeleton.
- Tahap 3: CRUD produk pelapak + upload foto Cloudinary + varian dinamis.
- Tahap 4: etalase publik (search, filter, varian, quantity, order WA ke nomor pelapak)
  dengan migrasi visual dari `_prototype-static`.
- Tahap 5: statistik klik WhatsApp + polish UI + deploy (Vercel untuk client,
  Render untuk server + Postgres).
