// server/controllers/productController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET: Ambil semua produk
exports.getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true }, 
      orderBy: { createdAt: 'desc' }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Gagal ambil data produk" });
  }
};

// POST: Tambah Produk Baru
exports.createProduct = async (req, res) => {
  try {
    // Tangkap 'size' dari body
    const { name, price, stock, categoryId, image, size } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        size: size || null, // Simpan size
        price: parseInt(price),
        stock: parseInt(stock),
        categoryId: parseInt(categoryId),
        image
      }
    });
    
    res.status(201).json(product);
  } catch (error) {
    console.error("❌ Error Create Product:", error);
    res.status(500).json({ error: "Gagal menambah produk" });
  }
};

// PUT: Update Produk (INI YANG PENTING UNTUK UPDATE UKURAN)
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    // Pastikan 'size' diambil dari req.body
    const { name, price, stock, categoryId, image, size } = req.body;

    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: {
        name,
        size: size || null, // Update kolom size
        price: parseInt(price),
        stock: parseInt(stock),
        categoryId: parseInt(categoryId),
        image
      }
    });

    res.json(product);
  } catch (error) {
    console.error("❌ Error Update Product:", error);
    res.status(500).json({ error: "Gagal update produk" });
  }
};

// DELETE: Hapus Produk
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: "Produk dihapus" });
  } catch (error) {
    res.status(500).json({ error: "Gagal hapus produk" });
  }
};

// IMPORT EXCEL (BULK)
exports.createBulkProducts = async (req, res) => {
  try {
    const products = req.body; 

    const formattedData = products.map(p => ({
      name: p.name,
      // Baca kolom size dari Excel
      size: p.size ? String(p.size) : null, 
      price: parseInt(p.price),
      stock: parseInt(p.stock),
      categoryId: parseInt(p.categoryId), 
      image: p.image || ''
    }));

    const result = await prisma.product.createMany({
      data: formattedData,
      skipDuplicates: true, 
    });

    res.status(201).json({ message: "Sukses import!", count: result.count });
  } catch (error) {
    console.error("❌ Error Bulk Import:", error);
    res.status(500).json({ error: "Gagal import data" });
  }
};