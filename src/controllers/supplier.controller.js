const supplierService = require('../services/supplier.service');
const ApiResponse = require('../utils/ApiResponse');

const createSupplier = async (req, res) => {
  const supplier = await supplierService.createSupplier(req.body);
  new ApiResponse(201, supplier, 'Supplier created successfully').send(res);
};

const listSuppliers = async (req, res) => {
  const suppliers = await supplierService.listSuppliers();
  new ApiResponse(200, suppliers).send(res);
};

const getSupplier = async (req, res) => {
  const supplier = await supplierService.getSupplierById(req.params.id);
  new ApiResponse(200, supplier).send(res);
};

const updateSupplier = async (req, res) => {
  const supplier = await supplierService.updateSupplier(req.params.id, req.body);
  new ApiResponse(200, supplier, 'Supplier updated successfully').send(res);
};

const deleteSupplier = async (req, res) => {
  await supplierService.deleteSupplier(req.params.id);
  new ApiResponse(200, null, 'Supplier deleted successfully').send(res);
};

const createCategory = async (req, res) => {
  const category = await supplierService.createCategory(req.body);
  new ApiResponse(201, category, 'Category created successfully').send(res);
};

const listCategories = async (req, res) => {
  const categories = await supplierService.listCategories();
  new ApiResponse(200, categories).send(res);
};

module.exports = {
  createSupplier,
  listSuppliers,
  getSupplier,
  updateSupplier,
  deleteSupplier,
  createCategory,
  listCategories,
};
