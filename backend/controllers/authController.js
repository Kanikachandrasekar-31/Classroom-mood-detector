const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/httpError');
const { signToken } = require('../utils/jwt');

const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return next(createError(400, 'Name, email, and password are required'));
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(createError(409, 'Email already registered'));
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: role || 'student'
  });

  const token = signToken(user);

  res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(createError(400, 'Email and password are required'));
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return next(createError(401, 'Invalid credentials'));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(createError(401, 'Invalid credentials'));
  }

  const token = signToken(user);

  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

module.exports = {
  register,
  login
};
