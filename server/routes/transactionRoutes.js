// server/routes/transactionRoutes.js
const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

// 1. Jalur POST: Untuk Checkout (Simpan Transaksi Baru)
// Diakses saat tombol "Bayar" diklik di Kasir
router.post('/', transactionController.createTransaction);

// 2. Jalur GET: Untuk Laporan (Ambil Data Riwayat)
// Diakses saat membuka halaman "Laporan Penjualan" di Admin
// INI YANG BARU KITA TAMBAHKAN
router.get('/', transactionController.getTransactions);

module.exports = router;