const { z } = require('zod');

const createProductSchema = z.object({
  body: z.object({
    sku: z.string().min(2),
    name: z.string().min(2),
    description: z.string().optional(),
    price: z.coerce.number().positive('Price must be positive'),
    quantity: z.coerce.number().int().nonnegative().default(0),
    reorderLevel: z.coerce.number().int().nonnegative().default(10),
    categoryId: z.string().uuid('Invalid categoryId'),
    supplierId: z.string().uuid('Invalid supplierId'),
  }),
});

const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    price: z.coerce.number().positive().optional(),
    reorderLevel: z.coerce.number().int().nonnegative().optional(),
    categoryId: z.string().uuid().optional(),
    supplierId: z.string().uuid().optional(),
  }),
});

const adjustStockSchema = z.object({
  body: z.object({
    change: z.coerce.number().int().refine((v) => v !== 0, 'change cannot be 0'),
    reason: z.string().min(3, 'Reason is required for audit trail'),
  }),
});

const listProductsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1).optional(),
    limit: z.coerce.number().int().positive().max(100).default(10).optional(),
    search: z.string().optional(),
    categoryId: z.string().uuid().optional(),
    lowStock: z.enum(['true', 'false']).optional(),
  }),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  adjustStockSchema,
  listProductsQuerySchema,
};
