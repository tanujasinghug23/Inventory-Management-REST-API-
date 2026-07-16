const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@inventory.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@inventory.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  const category = await prisma.category.upsert({
    where: { name: 'Electronics' },
    update: {},
    create: { name: 'Electronics' },
  });

  const supplier = await prisma.supplier.upsert({
    where: { email: 'supplier@techsource.com' },
    update: {},
    create: {
      name: 'TechSource Distributors',
      email: 'supplier@techsource.com',
      phone: '9999999999',
      address: 'Okhla Industrial Area, Delhi',
    },
  });

  await prisma.product.upsert({
    where: { sku: 'ELEC-001' },
    update: {},
    create: {
      sku: 'ELEC-001',
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse, 2.4GHz',
      price: 599.0,
      quantity: 50,
      reorderLevel: 10,
      categoryId: category.id,
      supplierId: supplier.id,
    },
  });

  console.log('Seed complete. Admin login: admin@inventory.com / Admin@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
