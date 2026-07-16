const router = require('express').Router();
const supplierController = require('../controllers/supplier.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { createCategorySchema } = require('../validations/supplier.validation');

router.use(authenticate);

router.post('/', authorize('ADMIN', 'MANAGER'), validate(createCategorySchema), supplierController.createCategory);
router.get('/', supplierController.listCategories);

module.exports = router;
