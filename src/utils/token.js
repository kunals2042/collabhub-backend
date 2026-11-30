import 'dotenv/config';
import jwt from 'jsonwebtoken';
import {
  randomBytes,
  createHash,
} from 'node:crypto';
import {
  ACCESS_TOKEN_EXPIRY,
  JWT_ISSUER,
  JWT_AUDIENCE,
  VERIFICATION_TOKEN_EXPIRY,
VERIFICATION_TOKEN_AUDIENCE,
} from '../constants/auth.constants.js';

const getJwtSecret = () => {
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) {
    throw new Error(
      'JWT_ACCESS_SECRET is not configured'
    );
  }

  return secret;
};

export const generateAccessToken = (user) => {
  return jwt.sign(
  {
  sub: user.id,
  role: user.role,
  authVersion: user.authVersion ?? 0,
},
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn: ACCESS_TOKEN_EXPIRY,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(
    token,
    getJwtSecret(),
    {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
};
export const generateRefreshToken = () => {
  return randomBytes(64).toString('hex');
};

export const hashRefreshToken = (token) => {
  return createHash('sha256')
    .update(token)
    .digest('hex');
};
export const generateVerificationToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      purpose: 'email-verification',
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn: VERIFICATION_TOKEN_EXPIRY,
      issuer: JWT_ISSUER,
      audience: VERIFICATION_TOKEN_AUDIENCE,
    }
  );
};

export const verifyVerificationToken = (token) => {
  return jwt.verify(
    token,
    getJwtSecret(),
    {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: VERIFICATION_TOKEN_AUDIENCE,
    }
  );
};