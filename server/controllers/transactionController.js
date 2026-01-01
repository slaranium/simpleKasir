// server/controllers/transactionController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// --- 1. FUNGSI CHECKOUT (TRANSAKSI BARU) ---
exports.createTransaction = async (req, res) => {
  const { total, items } = req.body; 
  // items berisi array: [{ productId, qty, subtotal }, ...]

  try {
    // A. Simpan data Transaksi & Detail Itemnya ke Database
    // Kita pakai prisma.transaction.create dengan nested write agar rapi
    const transaction = await prisma.transaction.create({
      data: {
        total: parseInt(total),
        items: {
          create: items.map(item => ({
            productId: parseInt(item.productId),
            qty: parseInt(item.qty),
            subtotal: parseInt(item.subtotal)
          }))
        }
      },
      include: {
        items: true // Sertakan item balikan untuk konfirmasi
      }
    });

    // B. Kurangi Stok Produk Satu per Satu
    // Loop setiap item yang dibeli, lalu update stok di tabel Product
    for (const item of items) {
      await prisma.product.update({
        where: { id: parseInt(item.productId) },
        data: {
          stock: {
            decrement: parseInt(item.qty) // Kurangi stok sesuai qty pembelian
          }
        }
      });
    }

    res.status(201).json(transaction);

  } catch (error) {
    console.error("❌ Gagal Transaksi:", error);
    res.status(500).json({ error: "Gagal memproses transaksi" });
  }
};

// --- 2. FUNGSI LIHAT LAPORAN (RIWAYAT TRANSAKSI) ---
// Ini fungsi baru untuk halaman Admin Laporan
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      // Ambil detail items, dan di dalam items ambil detail produknya (biar muncul nama barang)
      include: {
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc' // Urutkan dari yang paling baru (teratas)
      }
    });
    
    res.json(transactions);

  } catch (error) {
    console.error("❌ Gagal Ambil Laporan:", error);
    res.status(500).json({ error: "Gagal mengambil riwayat transaksi" });
  }
};