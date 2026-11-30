import express from 'express';

import {
  register,
  verifyOtp,
  resendOtp,
  login,
  refresh,
  logout,
  forgot,
  reset,
} from '../controllers/auth.controller.js';

import {
  authenticateVerification,
} from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', register);

router.post(
  '/verify-otp',
  authenticateVerification,
  verifyOtp
);

router.post(
  '/resend-otp',
  authenticateVerification,
  resendOtp
);

router.post('/login', login);

router.post('/refresh-token', refresh);

router.post('/logout', logout);

router.post('/forgot-password', forgot);

router.post('/reset-password', reset);

export default router;