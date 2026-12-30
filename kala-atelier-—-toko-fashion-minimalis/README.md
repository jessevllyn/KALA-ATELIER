# KALA ATELIER — Premium Fashion E-Commerce (Mobile First & cPanel Ready)

Website e-commerce fashion kontemporer berbasis **configuration-driven white-label**. Seluruh informasi bisnis—mulai dari nama merek, kontak WhatsApp, tema warna, katalog produk, varian ukuran & warna, stok per kombinasi, panduan ukuran, galeri, hingga FAQ—dikelola melalui satu file pusat: `shared/appConfig.js`.

---

## A. Ringkasan Proyek

### Fitur Utama
- **Desain Editorial Mobile-First**: Tipografi `Plus Jakarta Sans` (didukung `Cormorant Garamond` untuk aksen editorial), responsif penuh dari layar smartphone hingga desktop lebar.
- **Konfigurasi Bisnis Terpusat**: Frontend dan backend membaca data dari `shared/appConfig.js`.
- **Katalog Produk & Filter Real-Time**: Pencarian nama/bahan/warna, filter kategori, ukuran, warna, rentang harga, ketersediaan stok, produk diskon, dan pengurutan harga/terbaru/terpopuler.
- **Sistem Varian & Stok Per Kombinasi**: Validasi stok per pasangan warna dan ukuran. Varian habis otomatis nonaktif dan tidak dapat dimasukkan ke keranjang.
- **Panduan Ukuran (Size Guide)**: Tabel ukuran dalam sentimeter untuk atasan/outerwear dan celana panjang.
- **Keranjang & Wishlist Persisten**: Disimpan di `localStorage` browser, mendukung perubahan jumlah (terbatas stok varian), perubahan varian langsung di keranjang, dan penghapusan item.
- **Checkout via WhatsApp**: Validasi data pengiriman dan pembuatan ringkasan pesanan otomatis ter-encode (`encodeURIComponent`) menuju tautan WhatsApp resmi toko. Sistem tidak mengklaim pembayaran selesai sebelum dikonfirmasi oleh toko.
- **Konsultan Gaya AI (Gemini Backend)**: Terhubung melalui endpoint server `POST /api/recommendation` menggunakan SDK resmi `@google/genai` dengan rate limiting, validasi input, dan grounded pada katalog resmi.

### Teknologi yang Digunakan
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React, Google Font `Plus Jakarta Sans`.
- **Backend**: Node.js (ES Modules), Express.js, `@google/genai` (Interactions API).
- **Testing**: `node:test` dijalankan melalui `tsx --test`.

### Struktur Direktori
```text
├── app.js                     # Entry point produksi untuk cPanel Node.js Selector (ESM)
├── server.ts                  # Entry point development (Express + Vite Middleware)
├── server/
│   └── api.js                 # Router API bersama (/api/health, /api/products, /api/recommendation)
├── shared/
│   └── appConfig.js           # Konfigurasi bisnis terpusat (brand, kontak, katalog, ukuran, FAQ)
├── src/
│   ├── App.tsx                # Halaman utama storefront
│   ├── index.css              # Tailwind CSS v4 theme tokens & animasi
│   ├── main.tsx               # Entry React DOM
│   ├── types/store.ts         # Tipe data TypeScript
│   ├── utils/
│   │   ├── storeLogic.ts      # Logika murni filter, stok, keranjang, dan WhatsApp
│   │   └── storeLogic.test.ts # Unit test logika bisnis
│   └── components/            # Komponen modular UI (Header, PDP, Cart, Wishlist, AI, dll.)
├── index.html                 # HTML entry, SEO meta tags, Open Graph & favicon SVG
├── .env.example               # Template environment variable server
├── package.json               # Skrip build, dev, start, test, dan lint
└── README.md                  # Dokumentasi proyek & panduan cPanel
```

---

## B. Pengembangan Lokal (Local Development)

### Persyaratan
- Node.js versi **20.x atau lebih baru** (direkomendasikan Node.js 22 LTS).
- npm versi 9+.

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment Variable
Salin `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Isi nilai yang diperlukan:
```env
GEMINI_API_KEY="MASUKKAN_API_KEY_GEMINI_ANDA"
GEMINI_MODEL="gemini-helium"
PORT=3000
NODE_ENV="development"
APP_URL="http://localhost:3000"
ALLOWED_ORIGINS=""
```
> **Penting:** Jangan pernah menaruh `GEMINI_API_KEY` di kode frontend, variabel berawalan `VITE_`, maupun repository publik.

### 3. Menjalankan Server Development (Frontend + Backend)
```bash
npm run dev
```
Aplikasi berjalan pada `http://localhost:3000`.

### 4. Unit Test, Type-Check & Build Production
```bash
npm test
npm run lint
npm run build
```

### 5. Menguji Server Production Secara Lokal
```bash
NODE_ENV=production npm start
```

### 6. Menguji Endpoint API
```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/products
curl http://localhost:3000/api/products/ka-blazer-01
curl -X POST http://localhost:3000/api/recommendation \
  -H "Content-Type: application/json" \
  -d '{"message":"Rekomendasikan blazer linen untuk kerja"}'
```

---

## C. Cara Mengubah Data Bisnis (White-Label)

Buka **`shared/appConfig.js`** untuk mengganti seluruh identitas toko:
- `brandName`, `tagline`, `description`, `originCity`
- `contact.whatsapp` (format kode negara tanpa `+`, contoh `6281234567890`)
- `contact.email`, `contact.address`, `contact.instagram`
- `products`: nama, SKU, harga (angka integer Rupiah), `compareAtPrice`, material, perawatan, foto, warna, ukuran, dan stok per kombinasi.
- `sizeGuide`, `faq`, `shipping`, dan `promoBanner`.

> **Catatan Aset Foto:** Sebelum memublikasikan toko untuk transaksi nyata, pastikan seluruh foto produk diganti dengan foto asli milik bisnis dan periksa kembali bahwa URL aset di folder `dist/src/assets/images/` dapat diakses dengan baik.

> **Batasan Penyimpanan:** Katalog dan stok saat ini bersumber dari file konfigurasi (`shared/appConfig.js`) dan keranjang disimpan pada `localStorage` browser. Sistem ini ideal untuk pemesanan berbasis konfirmasi WhatsApp. Untuk manajemen stok multi-pengguna real-time atau pembayaran otomatis (payment gateway), tambahkan database server (misalnya PostgreSQL atau Firestore) dan autentikasi admin.

---

## D. Panduan Deployment cPanel (Node.js Selector)

1. **Siapkan Build Production**
   Jalankan di komputer lokal atau terminal server:
   ```bash
   npm install
   npm run build
   ```
   Pastikan folder `dist/` sudah terbentuk (termasuk `dist/index.html` dan `dist/src/assets/images/`).

2. **Unggah File ke Hosting**
   Unggah isi proyek (kecuali `node_modules/` dan `.env`) ke direktori aplikasi di cPanel, misalnya `/home/username/kala-atelier`.

3. **Buat Aplikasi di cPanel Node.js Selector**
   Buka **Setup Node.js App** → **Create Application**:
   - **Node.js version**: Pilih `20.x` atau `22.x`.
   - **Application mode**: `Production`.
   - **Application root**: `kala-atelier` (sesuaikan nama folder Anda).
   - **Application URL**: Pilih domain atau subdomain Anda.
   - **Application startup file**: `app.js`.

4. **Tambahkan Environment Variables**
   Pada halaman konfigurasi aplikasi di cPanel, tambahkan:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = *(API key Gemini asli Anda)*
   - `GEMINI_MODEL` = `gemini-helium`
   - `APP_URL` = `https://domainanda.com`
   *(Catatan: variabel `PORT` diatur otomatis oleh cPanel / Passenger).*

5. **Instal Dependencies & Jalankan**
   - Klik **Run NPM Install** pada panel cPanel (atau jalankan `npm install --omit=dev` di SSH setelah build).
   - Klik **Restart** pada panel Node.js Selector.
   - Verifikasi `https://domainanda.com/api/health` menampilkan status `ok`.

---

## E. Troubleshooting

| Masalah | Penyebab Umum | Solusi |
| :--- | :--- | :--- |
| **HTTP 404 saat refresh halaman** | Request belum melewati fallback SPA Express atau folder `dist/` belum ada. | Jalankan `npm run build` dan pastikan `app.js` menjadi startup file agar fallback `app.get("*", ...)` menyajikan `dist/index.html`. |
| **Gambar tidak muncul** | Aset `src/assets/images/` belum tersalin ke `dist/`. | Periksa konfigurasi `vite.config.ts` (plugin `copy-unbundled-src-assets`) dan pastikan `npm run build` selesai tanpa error. |
| **Konsultan Gaya AI gagal (503 / 502)** | `GEMINI_API_KEY` belum diisi atau `GEMINI_MODEL` tidak sesuai. | Periksa nilai `GEMINI_API_KEY` di environment cPanel/server dan lakukan **Restart** aplikasi setelah mengubahnya. |
| **Environment variable tidak terbaca** | Perubahan pada panel cPanel belum diterapkan ke proses Node.js. | Simpan ulang environment variable di Node.js Selector lalu klik **Restart**. |
| **Modul Node.js tidak ditemukan** | `node_modules` belum terinstal untuk versi Node.js di cPanel atau `"type": "module"` terhapus. | Jalankan ulang **Run NPM Install** dari cPanel dan pastikan `"type": "module"` tetap ada di `package.json`. |
| **Build Vite gagal** | Versi Node.js terlalu lama atau dependensi dev belum terpasang. | Gunakan Node.js 20+/22+ dan jalankan `npm install` (tanpa `--production`) sebelum menjalankan `npm run build`. |
| **Frontend gagal menghubungi `/api/*`** | Request API mengarah ke domain berbeda atau terblokir CORS. | Pastikan frontend dan backend disajikan dari satu domain melalui `app.js`. Jika berbeda domain, isi `ALLOWED_ORIGINS`. |
