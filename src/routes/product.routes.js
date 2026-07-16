const router = require('express').Router();
const productController = require('../controllers/product.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const {
  createProductSchema,
  updateProductSchema,
  adjustStockSchema,
  listProductsQuerySchema,
} = require('../validations/product.validation');

router.use(authenticate);

router.get('/', validate(listProductsQuerySchema), productController.listProducts);
router.get('/:id', productController.getProduct);

router.post(
  '/',
  authorize('ADMIN', 'MANAGER'),
  upload.single('image'),
  validate(createProductSchema),
  productController.createProduct
);

router.patch(
  '/:id',
  authorize('ADMIN', 'MANAGER'),
  validate(updateProductSchema),
  productController.updateProduct
);

router.delete('/:id', authorize('ADMIN'), productController.deleteProduct);

router.post(
  '/:id/stock',
  authorize('ADMIN', 'MANAGER'),
  validate(adjustStockSchema),
  productController.adjustStock
);

module.exports = router;
