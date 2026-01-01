# 🛒 POS simpleKasir

**POS Screamble Store** adalah aplikasi Point of Sales (Kasir) berbasis web yang modern, responsif, dan dirancang untuk efisiensi bisnis retail. Aplikasi ini memiliki fitur manajemen stok lengkap (termasuk varian ukuran), laporan transaksi real-time, dan hak akses bertingkat (Owner vs Staff).

Dibangun dengan arsitektur **Monorepo**: Frontend (Next.js) dan Backend (Express/Node.js) berada dalam satu repositori untuk kemudahan pengembangan.

---

## 🚀 Fitur Unggulan

### 🔐 1. Keamanan & Hak Akses (RBAC)
* **Login Multi-Role:** Memisahkan akses **Admin/Owner** dan **Kasir/Staff**.
* **Keamanan:** Menggunakan JWT (JSON Web Token) & enkripsi password Bcrypt.
* **Proteksi Rute:** Kasir tidak dapat mengakses halaman Admin; Pengguna tanpa login tidak dapat mengakses sistem.

### 🏪 2. Kasir (Front Office)
* **Transaksi Cepat:** Tambah barang ke keranjang dengan klik atau Scan Barcode.
* **Varian Produk:** Mendukung input dan tampilan **Ukuran (Size)** produk.
* **Logo Struk:** Cetak struk belanja profesional dengan Logo Toko di bagian atas.
* **Pencarian Pintar:** Filter barang berdasarkan Nama, Kategori, atau Barcode.

### 📊 3. Admin Dashboard (Back Office)
* **Analitik Eksekutif:** Grafik penjualan interaktif (Recharts) dengan filter:
    * *Hari Ini (Per Jam)*
    * *7 Hari Terakhir*
    * *Bulan Ini*
    * *Tahun Ini*
* **Manajemen Stok:** Tambah, Edit, Hapus produk (Gambar, Harga, Stok, Size).
* **Import Excel:** Upload massal data produk menggunakan file `.xlsx`.
* **Laporan Keuangan:** Ringkasan omzet dan riwayat transaksi lengkap.

---

## 🛠️ Teknologi (Tech Stack)

* **Frontend:** Next.js, Tailwind CSS, Lucide Icons, Axios, Recharts.
* **Backend:** Node.js, Express.js.
* **Database:** SQLite (via Prisma ORM) - *Bisa diganti ke MySQL/PostgreSQL mudah*.
* **Tools:** XLSX (Excel Processing), Bcryptjs, JsonWebToken.

---

## 💻 Panduan Instalasi & Menjalankan (Localhost)

Ikuti langkah-langkah ini untuk menjalankan aplikasi di komputer Anda.

### 1. Persiapan Awal
Pastikan **Node.js** sudah terinstall.
Clone repository ini ke komputer Anda:
```bash
git clone [https://github.com/username-anda/pos-screamble-app.git](https://github.com/username-anda/pos-screamble-app.git)
cd pos-screamble-app```

npx prisma db push
npx prisma generate

server
node index.js

cd client
npm install

npm run dev

Owner	admin	admin123
Kasir	kasir	kasir123

PORT :
Frontend (Port 3000)
Server (Port 5001)
http://localhost:3000/login
