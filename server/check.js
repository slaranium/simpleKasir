const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

console.log("🔍 SEDANG MEMERIKSA ISI PRISMA CLIENT...");

// Kita ambil semua properti yang ada di dalam Prisma
const keys = Object.keys(prisma).filter(key => !key.startsWith('_') && !key.startsWith('$'));

console.log("📋 MODEL YANG DITEMUKAN:", keys);

if (keys.includes('category')) {
    console.log("✅ AMAN! Model 'category' sudah ada.");
} else {
    console.log("❌ BAHAYA! Model 'category' HILANG/TIDAK TERBACA.");
}