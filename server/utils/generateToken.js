import jwt from 'jsonwebtoken';

/**
 * Generate a JWT token for the given user ID.
 * @param {string} id - User MongoDB _id
 * @returns {string} Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

export default generateToken;
