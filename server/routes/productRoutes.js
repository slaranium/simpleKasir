// server/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Jalur: /api/products
router.get('/', productController.getProducts);      // Ambil data
router.post('/', productController.createProduct);   // Simpan data (INI YANG TADI 404)
router.put('/:id', productController.updateProduct); // Edit data
router.delete('/:id', productController.deleteProduct); // Hapus data
router.post('/bulk', productController.createBulkProducts);

module.exports = router;