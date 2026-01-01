// server/index.js
const express = require('express');
const cors = require('cors');
const app = express();
const port = 5001;

// Import Routes
const productRoutes = require('./routes/productRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const categoryRoutes = require('./routes/categoryRoutes'); // <--- INI BARU KITA BUAT
const authController = require('./controllers/authController');

app.use(cors());
app.use(express.json());

// Jalankan Auto-Seed Admin saat server nyala
authController.seedAdmin(); 

// === DAFTAR ROUTES ===
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes); // <--- PASTI JALAN SEKARANG

// Route Login
app.post('/api/login', authController.login);

app.listen(port, () => {
  console.log(`🚀 Server Backend jalan di port ${port}`);
});