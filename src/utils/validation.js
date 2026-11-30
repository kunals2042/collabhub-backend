import {
  USER_ROLES,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_BYTES,
} from '../constants/auth.constants.js';

import { AppError } from './AppError.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegistration = (body) => {
  const {
    fullName,
    email,
    password,
    role,
  } = body || {};

  // Validate full name

  if (
    typeof fullName !== 'string' ||
    fullName.trim().length < 2 ||
    fullName.trim().length > 100
  ) {
    throw new AppError(
      'Please enter a valid full name',
      400
    );
  }

  // Validate email

  if (
    typeof email !== 'string' ||
    email.trim().length > 254 ||
    !emailRegex.test(email.trim())
  ) {
    throw new AppError(
      'Please enter a valid email address',
      400
    );
  }

  // Validate password

  if (
    typeof password !== 'string' ||
    password.length < PASSWORD_MIN_LENGTH
  ) {
    throw new AppError(
      'Password must contain at least 8 characters',
      400
    );
  }

  if (
    Buffer.byteLength(password, 'utf8') >
    PASSWORD_MAX_BYTES
  ) {
    throw new AppError(
      'Password is too long',
      400
    );
  }

  // Validate role

  if (!Object.values(USER_ROLES).includes(role)) {
    throw new AppError(
      'Please select a valid user role',
      400
    );
  }

  return {
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    password,
    role,
  };
};
export const validateEmail = (email) => {
  if (
    typeof email !== 'string' ||
    email.trim().length > 254 ||
    !emailRegex.test(email.trim())
  ) {
    throw new AppError(
      'Please enter a valid email address',
      400
    );
  }

  return email.trim().toLowerCase();
};

export const validateOtpVerification = (body) => {
  const { email, otp } = body || {};

  const validatedEmail = validateEmail(email);

  if (
    typeof otp !== 'string' ||
    !/^\d{6}$/.test(otp)
  ) {
    throw new AppError(
      'Please enter a valid 6-digit OTP',
      400
    );
  }

  return {
    email: validatedEmail,
    otp,
  };
};
export const validateLogin = (body) => {
  const { email, password } = body || {};

  const validatedEmail = validateEmail(email);

  if (
    typeof password !== 'string' ||
    password.length === 0 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new AppError(
      'Please enter a valid password',
      400
    );
  }

  return {
    email: validatedEmail,
    password,
  };
};
export const validateRefreshToken = (body) => {
  const { refreshToken } = body || {};

  if (
    typeof refreshToken !== 'string' ||
    !/^[a-f0-9]{128}$/.test(refreshToken)
  ) {
    throw new AppError(
      'Invalid refresh token',
      400
    );
  }

  return refreshToken;
};
export const validateResetPassword = (body) => {
  const { email, otp } =
    validateOtpVerification(body);

  const { newPassword } = body || {};

  if (
    typeof newPassword !== 'string' ||
    newPassword.length < 8
  ) {
    throw new AppError(
      'Password must contain at least 8 characters',
      400
    );
  }

  if (
    Buffer.byteLength(newPassword, 'utf8') > 72
  ) {
    throw new AppError(
      'Password is too long',
      400
    );
  }

  return {
    email,
    otp,
    newPassword,
  };
};