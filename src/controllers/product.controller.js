const productService = require('../services/product.service');
const ApiResponse = require('../utils/ApiResponse');

const createProduct = async (req, res) => {
  const product = await productService.createProduct(req.body, req.file?.buffer);
  new ApiResponse(201, product, 'Product created successfully').send(res);
};

const getProduct = async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  new ApiResponse(200, product).send(res);
};

const listProducts = async (req, res) => {
  const result = await productService.listProducts(req.query);
  new ApiResponse(200, result).send(res);
};

const updateProduct = async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  new ApiResponse(200, product, 'Product updated successfully').send(res);
};

const deleteProduct = async (req, res) => {
  await productService.deleteProduct(req.params.id);
  new ApiResponse(200, null, 'Product deleted successfully').send(res);
};

const adjustStock = async (req, res) => {
  const { change, reason } = req.body;
  const product = await productService.adjustStock(req.params.id, change, reason);
  new ApiResponse(200, product, 'Stock adjusted successfully').send(res);
};

module.exports = { createProduct, getProduct, listProducts, updateProduct, deleteProduct, adjustStock };
