const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const redisClient = require('../config/redis');

const createOrder = async (userId, { type, items }) => {
  return prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw ApiError.badRequest(`Product ${item.productId} not found`);

      if (type === 'SALE' && product.quantity < item.quantity) {
        throw ApiError.badRequest(`Insufficient stock for product "${product.name}"`);
      }

      totalAmount += Number(product.price) * item.quantity;
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
      });
    }

    const order = await tx.order.create({
      data: {
        type,
        userId,
        totalAmount,
        items: { create: orderItemsData },
      },
      include: { items: true },
    });

    return order;
  });
};

// Approving/fulfilling an order actually moves stock + writes a StockLog entry
const updateOrderStatus = async (orderId, status) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw ApiError.notFound('Order not found');
    if (order.status === 'FULFILLED' || order.status === 'CANCELLED') {
      throw ApiError.badRequest(`Order already ${order.status.toLowerCase()}, cannot change status`);
    }

    if (status === 'FULFILLED') {
      for (const item of order.items) {
        const delta = order.type === 'SALE' ? -item.quantity : item.quantity;
        const product = await tx.product.findUnique({ where: { id: item.productId } });

        const newQty = product.quantity + delta;
        if (newQty < 0) throw ApiError.badRequest(`Insufficient stock for product "${product.name}"`);

        await tx.product.update({ where: { id: item.productId }, data: { quantity: newQty } });
        await tx.stockLog.create({
          data: {
            productId: item.productId,
            change: delta,
            reason: `Order ${order.id} fulfilled (${order.type})`,
          },
        });
      }
    }

    const updated = await tx.order.update({ where: { id: orderId }, data: { status }, include: { items: true } });
    return updated;
  });
};

const listOrders = async ({ page = 1, limit = 10, status }) => {
  const where = status ? { status } : {};
  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: { include: { product: true } }, createdBy: { select: { id: true, name: true, email: true } } },
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count({ where }),
  ]);
  return { items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } };
};

const getOrderById = async (id) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, createdBy: { select: { id: true, name: true, email: true } } },
  });
  if (!order) throw ApiError.notFound('Order not found');
  return order;
};

module.exports = { createOrder, updateOrderStatus, listOrders, getOrderById };
