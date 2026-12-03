import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect routes — verifies JWT token and attaches user to request.
 */
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User not found');
      }

      if (!req.user.isActive) {
        res.status(403);
        throw new Error('Account is deactivated');
      }

      next();
    } catch (error) {
      if (!res.headersSent) {
        res.status(res.statusCode === 200 ? 401 : res.statusCode);
      }
      next(error);
    }
  } else {
    res.status(401);
    next(new Error('Not authorized, no token'));
  }
};

/**
 * Restrict route to admin users only.
 */
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    next(new Error('Not authorized, admin access required'));
  }
};

/**
 * Restrict route to student users only.
 */
export const studentOnly = (req, res, next) => {
  if (req.user && req.user.role === 'student') {
    next();
  } else {
    res.status(403);
    next(new Error('Not authorized, student access required'));
  }
};
