const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/products', require('./product.routes'));
router.use('/orders', require('./order.routes'));
router.use('/suppliers', require('./supplier.routes'));
router.use('/categories', require('./category.routes'));

module.exports = router;
