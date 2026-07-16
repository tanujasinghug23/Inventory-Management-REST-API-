const router = require('express').Router();
const orderController = require('../controllers/order.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { createOrderSchema, updateOrderStatusSchema } = require('../validations/order.validation');

router.use(authenticate);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.listOrders);
router.get('/:id', orderController.getOrder);
router.patch(
  '/:id/status',
  authorize('ADMIN', 'MANAGER'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

module.exports = router;
