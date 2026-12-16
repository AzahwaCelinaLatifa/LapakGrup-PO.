/**
 * Pengujian otomatis alur backend LapakGrup.PO.
 * Jalankan server terlebih dahulu (npm run dev / npm start), lalu:
 *   node scripts/e2e-test.js   atau   npm run test:e2e
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const BASE = `http://localhost:${process.env.PORT || 5000}/api`;
const DEMO_EMAIL = 'dapur@lapakgrup.id';
const DEMO_PASSWORD = 'password123';

const results = [];

function record(poin, pass, detail) {
  results.push({ poin, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${poin}${detail ? ' -> ' + detail : ''}`);
}

async function req(method, url, { token, body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }
  return { status: res.status, ok: res.ok, payload };
}

(async () => {
  let semuanyaPass = true;

  /* 1. Health check */
  try {
    const health = await req('GET', `${BASE}/health`);
    const pass = health.ok && health.payload && health.payload.status === 'ok';
    record('GET /api/health', pass, health.payload ? `status=${health.payload.status}` : 'tanpa body');
    semuanyaPass = semuanyaPass && pass;
  } catch (e) {
    record('GET /api/health', false, e.message);
    semuanyaPass = false;
  }

  /* 2. GET /api/products (baseline) */
  let baselineTotal = 0;
  let baselineMine = 0;
  try {
    const products = await req('GET', `${BASE}/products`);
    baselineTotal = products.payload ? products.payload.data.total : 0;
    record('GET /api/products', products.ok && baselineTotal > 0, `total=${baselineTotal}`);
    semuanyaPass = semuanyaPass && products.ok && baselineTotal > 0;
  } catch (e) {
    record('GET /api/products', false, e.message);
    semuanyaPass = false;
  }

  /* 3. Login akun demo */
  let token = null;
  try {
    const login = await req('POST', `${BASE}/auth/login`, { body: { email: DEMO_EMAIL, password: DEMO_PASSWORD } });
    token = login.payload && login.payload.data ? login.payload.data.token : null;
    record('POST /api/auth/login (akun demo)', login.ok && Boolean(token), login.ok ? 'token diterima' : `status=${login.status}`);
    semuanyaPass = semuanyaPass && login.ok && Boolean(token);
  } catch (e) {
    record('POST /api/auth/login (akun demo)', false, e.message);
    semuanyaPass = false;
  }
  if (!token) {
    console.error('Login gagal; hentikan pengujian.');
    process.exit(1);
  }

  /* Baseline mine */
  const mineAwal = await req('GET', `${BASE}/products/mine`, { token });
  baselineMine = mineAwal.payload ? mineAwal.payload.data.products.length : 0;

  /* 4. Tambah 2 produk baru pada lapak yang sama (multi-produk per lapak) */
  const produkBaru = [
    {
      title: '[E2E] Es Kopi Susu Gula Aren',
      category: 'makanan-minuman',
      price: 28000,
      stock: 15,
      poPeriod: '20-22 Des 2026',
      readyDate: 'Rabu, 23 Des 2026',
      imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=80',
      variants: [
        { name: 'Normal', extraPrice: 0 },
        { name: 'Extra Ukuran', extraPrice: 5000 },
      ],
    },
    {
      title: '[E2E] Roti Bakar Keju Cokelat',
      category: 'kue-dessert',
      price: 22000,
      stock: 12,
      poPeriod: '20-22 Des 2026',
      readyDate: 'Rabu, 23 Des 2026',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
      variants: [
        { name: 'Original', extraPrice: 0 },
        { name: 'Extra Keju', extraPrice: 5000 },
      ],
    },
  ];

  const idBaru = [];
  let tambahPass = true;
  for (const p of produkBaru) {
    const res = await req('POST', `${BASE}/products`, { token, body: p });
    const ok = res.ok && res.payload && res.payload.data.product && res.payload.data.product.variants.length === p.variants.length;
    if (res.ok) idBaru.push(res.payload.data.product.id);
    tambahPass = tambahPass && ok;
  }
  record(
    'POST /api/products (2 produk baru, 1 lapak)',
    tambahPass && idBaru.length === produkBaru.length,
    `berhasil=${idBaru.length}/${produkBaru.length}, varian tersimpan`
  );
  semuanyaPass = semuanyaPass && tambahPass && idBaru.length === produkBaru.length;

  /* 5. Etalase publik bertambah */
  const publikSesudah = await req('GET', `${BASE}/products`);
  const passPublik = publikSesudah.payload.data.total === baselineTotal + produkBaru.length;
  record('GET /api/products setelah tambah', passPublik, `total=${publikSesudah.payload.data.total} (baseline ${baselineTotal})`);
  semuanyaPass = semuanyaPass && passPublik;

  /* 6. Semua produk baru muncul di mine + statistik */
  const mineSesudah = await req('GET', `${BASE}/products/mine`, { token });
  const listMine = mineSesudah.payload.data.products;
  const semuanyaAda = idBaru.every((id) => listMine.some((p) => p.id === id));
  const statOk =
    mineSesudah.payload.data.stats.totalProducts === baselineMine + produkBaru.length &&
    typeof mineSesudah.payload.data.stats.totalWaClicks === 'number' &&
    typeof mineSesudah.payload.data.stats.outOfStockCount === 'number';
  record(
    'GET /api/products/mine (multi-produk + statistik)',
    semuanyaAda && statOk,
    `produk milik lapak=${listMine.length}, totalProduk=${mineSesudah.payload.data.stats.totalProducts}`
  );
  semuanyaPass = semuanyaPass && semuanyaAda && statOk;

  /* 7. PUT toggle stok (habis <-> buka) */
  const targetId = idBaru[0];
  const toggle1 = await req('PUT', `${BASE}/products/${targetId}`, { token, body: { stock: 0 } });
  const mineToggle = await req('GET', `${BASE}/products/mine`, { token });
  const stokSesudahHabis = mineToggle.payload.data.products.find((p) => p.id === targetId).stock;
  const toggle2 = await req('PUT', `${BASE}/products/${targetId}`, { token, body: { stock: 6 } });
  const mineToggle2 = await req('GET', `${BASE}/products/mine`, { token });
  const stokSesudahBuka = mineToggle2.payload.data.products.find((p) => p.id === targetId).stock;
  const passToggle =
    toggle1.ok && stokSesudahHabis === 0 && mineToggle.payload.data.stats.outOfStockCount > 0 && toggle2.ok && stokSesudahBuka === 6;
  record('PUT /api/products/:id (toggle stok 0 lalu 6)', passToggle, `stok=${stokSesudahHabis} -> ${stokSesudahBuka}`);
  semuanyaPass = semuanyaPass && passToggle;

  /* 8. track-wa increment klik */
  const klikAwal = mineToggle2.payload.data.stats.totalWaClicks;
  await req('POST', `${BASE}/products/${targetId}/track-wa`);
  const klik1 = await req('POST', `${BASE}/products/${targetId}/track-wa`);
  const mineKlik = await req('GET', `${BASE}/products/mine`, { token });
  const klikSesudah = mineKlik.payload.data.stats.totalWaClicks;
  const produkTarget = mineKlik.payload.data.products.find((p) => p.id === targetId);
  const passKlik = klik1.ok && klikSesudah === klikAwal + 2 && produkTarget.waClickCount >= 2;
  record('POST /api/products/:id/track-wa (increment)', passKlik, `totalKlikWA=${klikAwal} -> ${klikSesudah}`);
  semuanyaPass = semuanyaPass && passKlik;

  /* Cleanup: hapus produk uji agar database kembali bersih */
  let cleanupOk = true;
  for (const id of idBaru) {
    const del = await req('DELETE', `${BASE}/products/${id}`, { token });
    cleanupOk = cleanupOk && del.ok;
  }
  const publikAkhir = await req('GET', `${BASE}/products`);
  const passCleanup = cleanupOk && publikAkhir.payload.data.total === baselineTotal;
  record('Cleanup data uji (DELETE produk E2E)', passCleanup, `total kembali=${publikAkhir.payload.data.total}`);
  semuanyaPass = semuanyaPass && passCleanup;

  console.log('');
  console.log(`RINGKASAN: ${results.filter((r) => r.pass).length}/${results.length} poin PASS`);
  process.exit(semuanyaPass ? 0 : 1);
})().catch((e) => {
  console.error('Kesalahan tak terduga saat pengujian:', e);
  process.exit(1);
});
