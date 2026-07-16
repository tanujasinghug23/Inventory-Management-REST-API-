const { z } = require('zod');

const createOrderSchema = z.object({
  body: z.object({
    type: z.enum(['PURCHASE', 'SALE']),
    items: z
      .array(
        z.object({
          productId: z.string().uuid(),
          quantity: z.coerce.number().int().positive(),
        })
      )
      .min(1, 'Order must contain at least one item'),
  }),
});

const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'APPROVED', 'FULFILLED', 'CANCELLED']),
  }),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
