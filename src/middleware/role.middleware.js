import { AppError } from '../utils/AppError.js';

export const authorizeRole = (allowedRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError('Authentication required', 401)
      );
    }

    if (req.user.role !== allowedRole) {
      return next(
        new AppError('Access denied for this role', 403)
      );
    }

    next();
  };
};