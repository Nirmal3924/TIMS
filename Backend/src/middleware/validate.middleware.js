const { z } = require('zod');

const validate = (schema) => async (req, res, next) => {
  try {
    if (schema.body) {
      req.body = schema.body.parse(req.body);
    }
    if (schema.params) {
      req.params = schema.params.parse(req.params);
    }
    if (schema.query) {
      req.query = schema.query.parse(req.query);
    }
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues || error.errors || [];
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: issues.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    next(error);
  }
};

const validateBody = (schema) => validate({ body: schema });
const validateParams = (schema) => validate({ params: schema });
const validateQuery = (schema) => validate({ query: schema });

module.exports = {
  validate,
  validateBody,
  validateParams,
  validateQuery,
};
