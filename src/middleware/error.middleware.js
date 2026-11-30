import { AppError } from '../utils/AppError.js';

export const errorMiddleware = (
  error,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body',
    });
  }

  console.error(
    'Backend error:',
    error.name,
    error.code || ''
  );

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};