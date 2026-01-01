// server/controllers/authController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET_KEY = "rahasia_negara_screamble_store";

// --- LOGIN FUNCTION ---
exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(401).json({ error: "Username tidak ditemukan!" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ error: "Password salah!" });

    // Masukkan role ke dalam token
    const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '12h' });

    res.json({ 
        message: "Login Berhasil", 
        token, 
        username: user.username,
        role: user.role 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error server" });
  }
};

// --- AUTO-SEED FUNCTION (VERSI LEBIH PINTAR) ---
exports.seedAdmin = async () => {
    try {
        // 1. Cek User Admin
        const adminExist = await prisma.user.findUnique({ where: { username: 'admin' } });
        if (!adminExist) {
            const passAdmin = await bcrypt.hash("admin123", 10);
            await prisma.user.create({
                data: { username: "admin", password: passAdmin, role: "admin" }
            });
            console.log("✅ User 'admin' berhasil dibuat otomatis.");
        }

        // 2. Cek User Kasir
        const cashierExist = await prisma.user.findUnique({ where: { username: 'kasir' } });
        if (!cashierExist) {
            const passKasir = await bcrypt.hash("kasir123", 10);
            await prisma.user.create({
                data: { username: "kasir", password: passKasir, role: "cashier" }
            });
            console.log("✅ User 'kasir' berhasil dibuat otomatis.");
        }

    } catch (error) {
        console.error("Gagal seeding user:", error);
    }
};