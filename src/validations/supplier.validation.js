const { z } = require('zod');

const createSupplierSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().optional(),
    address: z.string().optional(),
  }),
});

const updateSupplierSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
  }),
});

const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2),
  }),
});

module.exports = {
  createSupplierSchema,
  updateSupplierSchema,
  createCategorySchema,
};
