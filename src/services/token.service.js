import prisma from '../config/database.js';

import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from '../utils/token.js';

import {
  REFRESH_TOKEN_EXPIRY_DAYS,
} from '../constants/auth.constants.js';

import { AppError } from '../utils/AppError.js';

export const createTokens = async (user) => {
  const accessToken = generateAccessToken(user);

  const refreshToken = generateRefreshToken();

  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date(
    Date.now() +
      REFRESH_TOKEN_EXPIRY_DAYS *
        24 * 60 * 60 * 1000
  );

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
  };
};

export const refreshTokens = async (refreshToken) => {
  const tokenHash = hashRefreshToken(refreshToken);

  const storedToken =
    await prisma.refreshToken.findUnique({
      where: {
        tokenHash,
      },

      include: {
        user: true,
      },
    });

  if (!storedToken) {
    throw new AppError(
      'Invalid refresh token',
      401
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new AppError(
      'Session expired. Please log in again',
      401
    );
  }

  if (!storedToken.user.isEmailVerified) {
    throw new AppError(
      'Invalid session',
      401
    );
  }

  const accessToken = generateAccessToken(
    storedToken.user
  );

  const newRefreshToken = generateRefreshToken();

  const newTokenHash = hashRefreshToken(
    newRefreshToken
  );

  const result =
    await prisma.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        tokenHash,
        expiresAt: {
          gt: new Date(),
        },
      },

      data: {
        tokenHash: newTokenHash,
      },
    });

  if (result.count !== 1) {
    throw new AppError(
      'Invalid refresh token',
      401
    );
  }

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const revokeRefreshToken = async (
  refreshToken
) => {
  const tokenHash = hashRefreshToken(refreshToken);

  await prisma.refreshToken.deleteMany({
    where: {
      tokenHash,
    },
  });
};