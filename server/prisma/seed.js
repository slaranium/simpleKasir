// server/prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Mulai seeding data...");

  // Daftar Kategori yang mau dibuat
  const categories = ['Baju', 'Celana', 'Jaket', 'Aksesoris'];
  
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat },
      update: {},
      create: { name: cat },
    });
  }

  console.log("✅ SUKSES! Database berhasil diisi kategori awal.");
}

main()
  .catch((e) => {
    console.error("❌ Gagal seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });