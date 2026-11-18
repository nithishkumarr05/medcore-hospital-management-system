import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'growwpark_enterprise_hms_super_secret_jwt_key_2026'
      );

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'User account no longer exists.' });
      }

      if (user.status !== 'ACTIVE') {
        return res.status(403).json({ success: false, message: 'Account is deactivated or suspended. Please contact administrator.' });
      }

      req.user = user;
      // Scoping: default hospital context from user profile or explicit header if super admin
      req.hospitalId = req.headers['x-hospital-id'] || user.hospital?.toString();

      next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session token.' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
  }
};
