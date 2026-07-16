const orderService = require('../services/order.service');
const ApiResponse = require('../utils/ApiResponse');

const createOrder = async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  new ApiResponse(201, order, 'Order created successfully').send(res);
};

const listOrders = async (req, res) => {
  const result = await orderService.listOrders(req.query);
  new ApiResponse(200, result).send(res);
};

const getOrder = async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  new ApiResponse(200, order).send(res);
};

const updateOrderStatus = async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  new ApiResponse(200, order, 'Order status updated').send(res);
};

module.exports = { createOrder, listOrders, getOrder, updateOrderStatus };
