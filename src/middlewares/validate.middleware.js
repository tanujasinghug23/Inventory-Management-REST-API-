const ApiError = require('../utils/ApiError');

// schema: a Zod object with optional .body/.params/.query keys
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const details = result.error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    throw ApiError.badRequest('Validation failed', details);
  }

  req.body = result.data.body ?? req.body;
  req.query = result.data.query ?? req.query;
  next();
};

module.exports = validate;
