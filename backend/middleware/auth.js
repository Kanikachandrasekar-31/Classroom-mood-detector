const jwt = require('jsonwebtoken');
const User = require('../models/User');
const createError = require('../utils/httpError');
const { env } = require('../config/env');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(createError(401, 'Authorization token missing'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(createError(401, 'User not found'));
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(createError(401, 'Invalid or expired token'));
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(createError(403, 'Forbidden'));
  }
  return next();
};

module.exports = { protect, authorize };
