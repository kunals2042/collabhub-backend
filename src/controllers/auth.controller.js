import prisma from '../config/database.js';
import {
  createTokens,
  refreshTokens,
  revokeRefreshToken,
} from '../services/token.service.js';
import {
  registerUser,
  loginUser,
} from '../services/auth.service.js';
import {
  forgotPassword,
  resetPassword,
} from '../services/password.service.js';
import {
  issueEmailOtp,
  verifyEmailOtp,
} from '../services/verification.service.js';
import {
  generateVerificationToken,
} from '../utils/token.js';
import {
  validateRegistration,
  validateEmail,
  validateOtpVerification,
  validateLogin,
  validateRefreshToken,
  validateResetPassword,
} from '../utils/validation.js';

import { AppError } from '../utils/AppError.js';

// Registration API

export const register = async (
  req,
  res,
  next
) => {
  try {
    const userData =
      validateRegistration(req.body);

    const user =
      await registerUser(userData);
const verificationToken =
  generateVerificationToken(user);
    let verification = null;

    let verificationEmailSent = false;

    try {
      verification =
        await issueEmailOtp(user);

      verificationEmailSent = true;
    } catch (error) {
      console.error(
        'Registration verification pending:',
        error.code || error.name
      );
    }

    return res.status(201).json({
      success: true,

      message: verificationEmailSent
        ? 'Registration successful. Verification email sent'
        : 'Account created. Please request a verification code',

     data: {
  ...user,
  verificationToken,
  verificationEmailSent,
  verification,
},
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP API

export const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } =
      validateOtpVerification(req.body);

    if (email !== req.verificationUser.email) {
      throw new AppError(
        'Invalid verification request',
        403
      );
    }

    await verifyEmailOtp(email, otp);

    const user = await prisma.user.findUnique({
      where: {
        id: req.verificationUser.id,
      },

      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isEmailVerified: true,
        isProfileComplete: true,
        authVersion: true,
      },
    });

    if (!user || !user.isEmailVerified) {
      throw new AppError(
        'Email verification failed',
        401
      );
    }

    const tokens = await createTokens(user);

const { authVersion, ...userDetails } = user;

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully',

     data: {
  user: userDetails,
  ...tokens,
},
    });
  } catch (error) {
    next(error);
  }
};

// Resend OTP API

export const resendOtp = async (req, res, next) => {
  try {
    const email = validateEmail(req.body?.email);

    if (email !== req.verificationUser.email) {
      throw new AppError(
        'Invalid verification request',
        403
      );
    }

    const result = await issueEmailOtp(
      req.verificationUser
    );

    return res.status(200).json({
      success: true,
      message: 'Verification code sent successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const userData = validateLogin(req.body);

    const result = await loginUser(userData);

    if (result.requiresEmailVerification) {
      return res.status(403).json({
        success: false,

        message: 'Please verify your email address',

        code: 'EMAIL_NOT_VERIFIED',

        data: result,
      });
    }

    return res.status(200).json({
      success: true,

      message: 'Login successful',

      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const refresh = async (req, res, next) => {
  try {
    const refreshToken = validateRefreshToken(
      req.body
    );

    const tokens = await refreshTokens(
      refreshToken
    );

    return res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokens,
    });
  } catch (error) {
    next(error);
  }
};
export const logout = async (req, res, next) => {
  try {
    const refreshToken = validateRefreshToken(
      req.body
    );

    await revokeRefreshToken(refreshToken);

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    next(error);
  }
};
export const forgot = async (req, res, next) => {
  try {
    const email = validateEmail(req.body?.email);

    await forgotPassword(email);

    return res.status(200).json({
      success: true,

      message:
        'If an account exists, a password reset code will be sent',
    });
  } catch (error) {
    next(error);
  }
};
export const reset = async (req, res, next) => {
  try {
    const userData =
      validateResetPassword(req.body);

    await resetPassword(userData);

    return res.status(200).json({
      success: true,

      message: 'Password reset successfully',
    });
  } catch (error) {
    next(error);
  }
};