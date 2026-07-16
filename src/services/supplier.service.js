const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

const createSupplier = (data) => prisma.supplier.create({ data });

const listSuppliers = () => prisma.supplier.findMany({ orderBy: { name: 'asc' } });

const getSupplierById = async (id) => {
  const supplier = await prisma.supplier.findUnique({ where: { id }, include: { products: true } });
  if (!supplier) throw ApiError.notFound('Supplier not found');
  return supplier;
};

const updateSupplier = async (id, data) => {
  const existing = await prisma.supplier.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Supplier not found');
  return prisma.supplier.update({ where: { id }, data });
};

const deleteSupplier = async (id) => {
  const existing = await prisma.supplier.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Supplier not found');
  await prisma.supplier.delete({ where: { id } });
};

const createCategory = (data) => prisma.category.create({ data });
const listCategories = () => prisma.category.findMany({ orderBy: { name: 'asc' } });

module.exports = {
  createSupplier,
  listSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
  createCategory,
  listCategories,
};
