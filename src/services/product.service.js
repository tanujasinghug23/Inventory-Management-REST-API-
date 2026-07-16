const prisma = require('../config/db');
const redisClient = require('../config/redis');
const ApiError = require('../utils/ApiError');
const { uploadToCloudinary } = require('../config/cloudinary');

const CACHE_TTL_SECONDS = 300; // 5 min
const cacheKey = (id) => `product:${id}`;
const listCacheKeyPrefix = 'products:list:';

const invalidateProductCaches = async (id) => {
  if (id) await redisClient.del(cacheKey(id));
  const keys = await redisClient.keys(`${listCacheKeyPrefix}*`);
  if (keys.length) await redisClient.del(keys);
};

const createProduct = async (data, imageBuffer) => {
  const [category, supplier] = await Promise.all([
    prisma.category.findUnique({ where: { id: data.categoryId } }),
    prisma.supplier.findUnique({ where: { id: data.supplierId } }),
  ]);
  if (!category) throw ApiError.badRequest('Invalid categoryId');
  if (!supplier) throw ApiError.badRequest('Invalid supplierId');

  let imageUrl;
  if (imageBuffer) {
    const uploadResult = await uploadToCloudinary(imageBuffer);
    imageUrl = uploadResult.secure_url;
  }

  const product = await prisma.product.create({ data: { ...data, imageUrl } });
  await invalidateProductCaches();
  return product;
};

const getProductById = async (id) => {
  const cached = await redisClient.get(cacheKey(id));
  if (cached) return JSON.parse(cached);

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, supplier: true },
  });
  if (!product) throw ApiError.notFound('Product not found');

  await redisClient.setex(cacheKey(id), CACHE_TTL_SECONDS, JSON.stringify(product));
  return product;
};

const listProducts = async ({ page = 1, limit = 10, search, categoryId, lowStock }) => {
  const key = `${listCacheKeyPrefix}${JSON.stringify({ page, limit, search, categoryId, lowStock })}`;
  const cached = await redisClient.get(key);
  if (cached) return JSON.parse(cached);

  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(categoryId && { categoryId }),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true, supplier: true },
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);

  const filtered = lowStock === 'true' ? items.filter((p) => p.quantity <= p.reorderLevel) : items;

  const result = {
    items: filtered,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
  };

  await redisClient.setex(key, 60, JSON.stringify(result)); // short TTL, list changes often
  return result;
};

const updateProduct = async (id, data) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Product not found');

  const product = await prisma.product.update({ where: { id }, data });
  await invalidateProductCaches(id);
  return product;
};

const deleteProduct = async (id) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Product not found');

  await prisma.product.delete({ where: { id } });
  await invalidateProductCaches(id);
};

// Stock changes always go through this + StockLog so quantity is auditable
const adjustStock = async (id, change, reason) => {
  const product = await prisma.$transaction(async (tx) => {
    const existing = await tx.product.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound('Product not found');

    const newQuantity = existing.quantity + change;
    if (newQuantity < 0) throw ApiError.badRequest('Insufficient stock for this adjustment');

    const updated = await tx.product.update({
      where: { id },
      data: { quantity: newQuantity },
    });

    await tx.stockLog.create({
      data: { productId: id, change, reason },
    });

    return updated;
  });

  await invalidateProductCaches(id);
  return product;
};

module.exports = {
  createProduct,
  getProductById,
  listProducts,
  updateProduct,
  deleteProduct,
  adjustStock,
};
