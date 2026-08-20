import jwt from 'jsonwebtoken';
import config from '../config/config.js';

export const generateToken = (userId) => 
  jwt.sign({ userId }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch {
    return null;
  }
};