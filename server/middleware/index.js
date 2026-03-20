const { authenticate, optionalAuth, authorize, hasPermission } = require('./auth');
const { validateObjectId, validateRequired, validateEmail, sanitizeInput } = require('./validation');
const { errorHandler, notFound } = require('./errorHandler');

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
  hasPermission,
  validateObjectId,
  validateRequired,
  validateEmail,
  sanitizeInput,
  errorHandler,
  notFound
};
