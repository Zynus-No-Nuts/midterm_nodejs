const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const authService = {
  async register(data) {
    const existing = await User.findOne({ email: data.email });
    if (existing) throw new Error('Email đã được sử dụng');
    const user = new User(data);
    await user.save();
    return user;
  },

  async login(email, password) {
    const user = await User.findOne({ email });
    if (!user) throw new Error('Email hoặc mật khẩu không đúng');
    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw new Error('Email hoặc mật khẩu không đúng');
    return user;
  },

  generateToken(userId) {
    return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  },

  verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
  },

  async getUserById(id) {
    return User.findById(id).select('-password');
  },
};

module.exports = authService;
