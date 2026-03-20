// Async handler wrapper to avoid try-catch in every controller
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Format date to YYYY-MM-DD
const formatDate = (date) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

// Format INR currency
const formatINR = (amount) => {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
};

// Parse date string to start of day
const startOfDay = (dateStr) => {
  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);
  return date;
};

// Parse date string to end of day
const endOfDay = (dateStr) => {
  const date = new Date(dateStr);
  date.setHours(23, 59, 59, 999);
  return date;
};

// Get current month and year
const getCurrentPeriod = () => {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear()
  };
};

// Calculate work duration in minutes
const calculateWorkDuration = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  return Math.floor((new Date(checkOut) - new Date(checkIn)) / (1000 * 60));
};

// Generate random code
const generateCode = (prefix, length = 6) => {
  const randomNum = Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, '0');
  return `${prefix}-${randomNum}`;
};

// Paginate results
const paginate = (query, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  return query.skip(skip).limit(limit);
};

// Build filter from query params
const buildFilter = (query, allowedFields) => {
  const filter = {};
  allowedFields.forEach(field => {
    if (query[field] !== undefined && query[field] !== '') {
      filter[field] = query[field];
    }
  });
  return filter;
};

module.exports = {
  asyncHandler,
  formatDate,
  formatINR,
  startOfDay,
  endOfDay,
  getCurrentPeriod,
  calculateWorkDuration,
  generateCode,
  paginate,
  buildFilter
};
