const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');

const register = async (req, res) => {
  const user = await authService.register(req.body);
  new ApiResponse(201, user, 'User registered successfully').send(res);
};

const login = async (req, res) => {
  const result = await authService.login(req.body);
  new ApiResponse(200, result, 'Login successful').send(res);
};

const refresh = async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken);
  new ApiResponse(200, result, 'Access token refreshed').send(res);
};

const me = async (req, res) => {
  new ApiResponse(200, req.user, 'Current user').send(res);
};

module.exports = { register, login, refresh, me };
