const router = require('express').Router();
const supplierController = require('../controllers/supplier.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { createSupplierSchema, updateSupplierSchema } = require('../validations/supplier.validation');

router.use(authenticate);

router.post('/', authorize('ADMIN', 'MANAGER'), validate(createSupplierSchema), supplierController.createSupplier);
router.get('/', supplierController.listSuppliers);
router.get('/:id', supplierController.getSupplier);
router.patch('/:id', authorize('ADMIN', 'MANAGER'), validate(updateSupplierSchema), supplierController.updateSupplier);
router.delete('/:id', authorize('ADMIN'), supplierController.deleteSupplier);

module.exports = router;
