<div align="center">

# LapakGrup.PO

### Etalase Pre-Order Terpusat untuk Komunitas dan Grup WhatsApp

*Pilih produk dengan harga jelas, pesan langsung ke WhatsApp pelapak.*

[![Website](https://img.shields.io/badge/Kunjungi_LapakGrup.PO-FACC15?style=for-the-badge&logo=vercel&logoColor=18181B)](https://lapakgrup-po.vercel.app)

<br/>

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/Neon_PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## Daftar Isi

- [Tentang LapakGrup.PO](#tentang-lapakgruppo)
- [Latar Belakang](#latar-belakang)
- [Tujuan Pengembangan](#tujuan-pengembangan)
- [Fitur Utama](#fitur-utama)
- [Alur Penggunaan](#alur-penggunaan)
- [Peran Pengguna](#peran-pengguna)
- [Tech Stack](#tech-stack)
- [Arsitektur Sistem](#arsitektur-sistem)
- [Desain Antarmuka](#desain-antarmuka)
- [Struktur Repository](#struktur-repository)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Konfigurasi Environment Variables](#konfigurasi-environment-variables)
- [Akses Aplikasi](#akses-aplikasi)
- [Pengembang](#pengembang)

---

## Tentang LapakGrup.PO

**LapakGrup.PO** merupakan platform katalog dan etalase *pre-order* (PO) berbasis web yang dirancang untuk menyatukan seluruh lapak anggota komunitas atau grup WhatsApp ke dalam satu halaman yang rapi, cepat dipindai, dan mudah digunakan.

Setiap pelapak dapat mendaftarkan akun, mengelola banyak produk PO beserta varian harga dan jadwal *ready*, serta memantau minat pembeli melalui statistik klik WhatsApp. Di sisi lain, pembeli dapat menelusuri produk berdasarkan kategori dinamis, menghitung total harga otomatis, dan langsung mengirim format pesanan rapi ke nomor WhatsApp pelapak pemilik produk.

### Sasaran Pengguna

- Komunitas dan grup WhatsApp warga / perumahan.
- Pelaku usaha makanan, minuman, kue, dan *fresh produce* berbasis *pre-order*.
- Penjual rumahan yang mengelola banyak kloter PO sekaligus.
- Anggota grup yang ingin ikut PO tanpa harus menyelam riwayat chat.

## Latar Belakang

Aktivitas *pre-order* di dalam grup WhatsApp sering kali menimbulkan kendala: informasi produk tenggelam oleh pesan lain, harga dan pilihan varian tidak tercantum jelas, pembeli bingung melihat jadwal tutup PO dan tanggal *ready*, serta pelapak kesulitan melacak minat pembeli.

**LapakGrup.PO** hadir sebagai etalase terpusat yang merapikan seluruh penawaran dalam satu tempat—menggabungkan kemudahan katalog visual dengan kecepatan transaksi langsung melalui WhatsApp.

## Tujuan Pengembangan

- Menyatukan seluruh lapak PO komunitas dalam satu etalase yang rapi dan mudah dicari.
- Menampilkan harga Rupiah, pilihan varian, periode PO, dan tanggal *ready* secara transparan.
- Mempermudah proses pemesanan melalui template pesan WhatsApp otomatis yang menyertakan nama pelanggan.
- Memberikan kendali penuh bagi pelapak untuk mengelola multi-produk, stok, dan kategori kustom.
- Menyediakan statistik klik order WhatsApp untuk memantau performa minat pembeli.

---

## Fitur Utama

### 01. Etalase Publik & Katalog Compact

Halaman utama yang dirancang ringkas agar pembeli dapat memindai banyak produk PO dalam satu layar.

- Kartu produk *compact* dengan rasio foto proporsional (`4:3`).
- Penanda visual otomatis untuk produk habis (`stock === 0`) berupa tampilan abu-abu (*grayscale*) dan stempel **SOLD**.
- Strip jadwal ringkas `Periode PO` dan `Ready` dalam satu baris.
- Pencarian produk dan filter kategori dinamis.

### 02. Detail Produk Interaktif (Modal / Drawer)

Tampilan detail produk yang terinspirasi dari pola *e-commerce* modern agar proses memilih varian dan jumlah tetap nyaman di desktop maupun mobile.

- *Scrollable content card* dengan *sticky top header* dan *sticky bottom action bar*.
- Pemilihan varian/tambahan dinamis dengan kalkulasi harga otomatis.
- Pilihan cepat jumlah (*predefined quantity*: `1`, `2`, `3`, `5` pcs) serta kontrol custom `-` dan `+`.
- Bagian **Produk Lainnya** yang tetap dapat di-scroll dan diklik langsung tanpa menutup modal.

### 03. Order Otomatis ke WhatsApp

Menghubungkan pembeli langsung ke nomor WhatsApp pelapak pemilik produk dengan format pesan terstruktur.

- Input **Nama Pelanggan** (otomatis terisi jika sedang login, tetap dapat diedit).
- Perhitungan total harga `(harga dasar + tambahan varian) x jumlah`.
- Pencatatan statistik klik (`POST /api/products/:id/track-wa`) setiap kali pesanan dikirim.
- Template pesan otomatis via `wa.me` lengkap dengan nama lapak, nama pemesan, nama produk, jumlah, varian, tanggal *ready*, dan total harga.

### 04. Dashboard Pelapak & Manajemen Multi-Produk

Ruang kerja terproteksi bagi setiap pelapak untuk mengelola seluruh produk PO milik lapaknya.

- Ringkasan statistik (*Bento Stats*): Total Produk, Produk Slot Penuh/Habis, dan Total Klik Order WhatsApp.
- Dukungan **multi-produk** tanpa batas dalam satu lapak.
- **Quick Toggle Stok** sekali klik antara `Open PO` dan `Tandai Habis`.
- Modal tambah/edit produk dengan **Dynamic Variants Builder** (tambah/hapus opsi varian dan harga tambahan).
- Upload foto produk (via Cloudinary) maupun input URL gambar dengan *live preview*.
- Dukungan **kategori dinamis/kustom**—pelapak bebas mengetik kategori baru yang otomatis muncul di filter halaman utama dan footer.
- Pop-up konfirmasi (*Confirm Modal*) yang konsisten saat menghapus produk atau keluar dari akun.

### 05. Autentikasi & Dual Mode Seamless

- Registrasi pelapak baru (Nama Lengkap, Nama Lapak, Nomor WhatsApp Aktif, Email, dan Password).
- Login aman berbasis **JWT** dengan *Protected Route* pada halaman `/dashboard`.
- Tombol pintas **Isi Akun Demo** pada halaman login untuk pengujian cepat.
- Perpindahan mulus antara **Kelola Lapak Saya** (`/dashboard`) dan **Lihat Etalase Publik** (`/`).

---

## Alur Penggunaan

```mermaid
flowchart TD
    A[Pembeli Buka Etalase /] --> B[Cari / Filter Kategori Dinamis]
    B --> C[Klik Kartu Produk]
    C --> D[Buka Detail Produk]
    D --> E[Pilih Varian, Jumlah & Isi Nama Pemesan]
    E --> F[Klik Pesan WA]
    F --> G[Catat Statistik Klik WA di Database]
    G --> H[Buka WhatsApp Pelapak dengan Pesan Otomatis]

    I[Pelapak Login / Register] --> J[Masuk Dashboard /dashboard]
    J --> K[Tambah / Edit Multi-Produk & Kategori Kustom]
    K --> L[Quick Toggle Stok Open PO / SOLD]
    L --> M[Pantau Statistik Klik WA]
```

---

## Peran Pengguna

| Peran | Akses & Kemampuan |
|---|---|
| **Pembeli (Publik)** | Menjelajahi etalase, mencari & memfilter kategori dinamis, melihat detail produk, memilih varian/jumlah, dan memesan via WhatsApp tanpa wajib login |
| **Pelapak (Seller)** | Mendaftar/masuk akun, mengelola banyak produk PO & varian, mengatur kategori kustom, toggle stok, mengunggah foto, dan memantau statistik klik WhatsApp di `/dashboard` |

---

## Tech Stack

### Frontend

| Teknologi | Implementasi |
|---|---|
| [React](https://react.dev/) | Pengembangan antarmuka berbasis komponen |
| [Vite](https://vite.dev/) | Build tool dan development server |
| [Tailwind CSS](https://tailwindcss.com/) | Styling responsif dengan sistem desain Neo-Brutalist |
| [React Router](https://reactrouter.com/) | Routing SPA (`/`, `/login`, `/register`, `/dashboard`) |
| [Lucide React](https://lucide.dev/) | Ikon antarmuka yang konsisten tanpa emoji |

### Backend & Database

| Teknologi | Implementasi |
|---|---|
| [Node.js](https://nodejs.org/) & [Express](https://expressjs.com/) | REST API dan logika bisnis |
| [Prisma ORM](https://www.prisma.io/) | Skema, query, dan manajemen database |
| [Neon PostgreSQL](https://neon.tech/) | Database relasional *serverless* dengan koneksi *pooled* |
| JWT & bcryptjs | Autentikasi dan keamanan kata sandi |
| Multer & [Cloudinary](https://cloudinary.com/) | Pengelolaan upload gambar produk (opsional) |

### DevOps & Deployment

| Teknologi | Implementasi |
|---|---|
| [Vercel](https://vercel.com/) | Hosting static frontend & Express Serverless Functions dalam satu proyek |
| Concurrently | Menjalankan `server/` dan `client/` bersamaan dalam satu perintah lokal |

---

## Arsitektur Sistem

Aplikasi menggunakan struktur **monorepo** yang di-deploy penuh di **Vercel** dalam satu proyek: frontend React Vite disajikan sebagai static output (`client/dist`), sementara backend Express dijalankan melalui **Vercel Serverless Function** (`api/index.js`) yang terhubung ke **Neon PostgreSQL** menggunakan *pooled connection string*.

```mermaid
flowchart TB
    A[Pengguna] --> B[Vercel Edge Network]

    subgraph Vercel
        B --> C[Static Frontend - React & Vite]
        B -->|/api/*| D[Serverless Function - api/index.js]
        D --> E[Express REST API]
        E --> F[Prisma Client]
    end

    F --> G[(Neon PostgreSQL)]
    E -.->|Upload Foto| H[Cloudinary]
    A -.->|Order Langsung| I[WhatsApp Pelapak]
```

---

## Desain Antarmuka

**LapakGrup.PO** mengusung gaya visual **Neo-Brutalist Lokal** yang tajam, hangat, dan bebas dari *clutter* maupun penggunaan emoji.

| Elemen | Penerapan |
|---|---|
| Background | Warm Cream (`#FAF7F0`) |
| Surface / Card | Pure White (`#FFFFFF`) |
| Primary Ink & Border | Charcoal Black (`#18181B`) |
| Accent Color | Turmeric Yellow (`#FACC15`) |
| Typography | `Space Grotesk` & `DM Sans` |
| Iconography | `lucide-react` (`strokeWidth={2.5}`) |
| Card Style | Rounded borders (`rounded-xl` / `rounded-2xl`) dengan solid hard shadow |

---

## Struktur Repository

```text
LapakGrup-PO/
│
├── api/
│   └── index.js             # Entry point Vercel Serverless Functions
│
├── client/
│   ├── src/
│   │   ├── components/      # Navbar, HeroSection, Footer, ProductCard, ProductDetailModal, ProductFormModal, ConfirmModal, ProtectedRoute
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # HomePage, LoginPage, RegisterPage, DashboardPage
│   │   ├── services/        # Konfigurasi API (api.js)
│   │   └── App.jsx          # Konfigurasi routing aplikasi
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── prisma/
│   │   └── schema.prisma    # Skema database Prisma (PostgreSQL)
│   ├── src/
│   │   └── index.js         # Aplikasi Express utama
│   └── package.json
│
├── package.json             # Konfigurasi root (concurrently & dependensi runtime serverless)
├── vercel.json              # Build command, output directory, rewrites SPA & API
└── README.md
```

---

## Menjalankan Secara Lokal

### Prasyarat

- Node.js >= 18
- Database PostgreSQL (misalnya dari [Neon](https://neon.tech/))

### Langkah Instalasi

1. Clone repositori ini:
   ```bash
   git clone [https://github.com/AzahwaCelinaLatifa/LapakGrup-PO..git](https://github.com/AzahwaCelinaLatifa/LapakGrup-PO..git)
   cd LapakGrup-PO.
   ```

2. Install seluruh dependensi (root, server, dan client):
   ```bash
   npm run install:all
   ```

3. Salin/buat file `server/.env` dan isi variabel lingkungan yang diperlukan.

4. Generate Prisma Client:
   ```bash
   npx prisma generate --schema server/prisma/schema.prisma
   ```

5. Jalankan backend dan frontend secara bersamaan dengan satu perintah:
   ```bash
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

---

## Konfigurasi Environment Variables

| Variabel | Status | Keterangan |
|---|---|---|
| `DATABASE_URL` | Wajib | Connection string *pooled* Neon PostgreSQL (`?pgbouncer=true&connection_limit=1&sslmode=require`) |
| `JWT_SECRET` | Wajib | String acak panjang untuk penandatanganan token JWT |
| `CLIENT_URL` | Wajib | URL asal frontend (`http://localhost:5173` di lokal, domain Vercel di produksi) |
| `CLOUDINARY_CLOUD_NAME` | Opsional | Nama cloud Cloudinary untuk upload file gambar |
| `CLOUDINARY_API_KEY` | Opsional | API Key Cloudinary |
| `CLOUDINARY_API_SECRET` | Opsional | API Secret Cloudinary |

---

## Akses Aplikasi

| Akses | Tautan |
|---|---|
| **Website Utama** | [https://lapakgrup-po.vercel.app](https://lapakgrup-po.vercel.app) |
| **Health Check API** | [https://lapakgrup-po.vercel.app/api/health](https://lapakgrup-po.vercel.app/api/health) |

### Akun Demo Pelapak

Untuk mencoba fitur dashboard tanpa mendaftar akun baru, buka halaman `/login` lalu klik tombol **Isi Akun Demo** (atau gunakan kredensial berikut):

- **Email:** `dapur@lapakgrup.id`
- **Password:** `password123`

---

## Pengembang

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/AzahwaCelinaLatifa">
        <img src="https://github.com/AzahwaCelinaLatifa.png" width="100px" alt="Azahwa Celina Latifa"/>
        <br/>
        <b>Azahwa Celina Latifa</b>
      </a>
      <br/>
      UI/UX Designer & Full-Stack Developer
    </td>
  </tr>
</table>

[![GitHub](https://img.shields.io/badge/GitHub-AzahwaCelinaLatifa-181717?style=for-the-badge&logo=github)](https://github.com/AzahwaCelinaLatifa)

---

<div align="center">

### LapakGrup.PO

**Etalase pre-order terpusat untuk komunitas dan grup WhatsApp.**

[Website](https://lapakgrup-po.vercel.app) · [GitHub](https://github.com/AzahwaCelinaLatifa)

<br/>

© 2026 Azahwa Celina Latifa. All rights reserved.

</div>
