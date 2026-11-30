import bcrypt from 'bcrypt';

import prisma from '../config/database.js';

import {
  SALT_ROUNDS,
} from '../constants/auth.constants.js';

import { AppError } from '../utils/AppError.js';
import {
  createTokens,
} from './token.service.js';
import {
  generateVerificationToken,
} from '../utils/token.js';
export const registerUser = async (userData) => {
  const {
    fullName,
    email,
    password,
    role,
  } = userData;

  // Check whether the user already exists

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new AppError(
      'Email is already registered',
      409
    );
  }

  // Hash the password

  const passwordHash = await bcrypt.hash(
    password,
    SALT_ROUNDS
  );

  // Create the user in PostgreSQL

  try {
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        role,
      },

      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isEmailVerified: true,
        isProfileComplete: true,
        createdAt: true,
      },
    });

    return user;
  } catch (error) {
    if (error.code === 'P2002') {
      throw new AppError(
        'Email is already registered',
        409
      );
    }

    throw error;
  }
};
export const loginUser = async (userData) => {
  const { email, password } = userData;

  // Find user in the database

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new AppError(
      'Invalid email or password',
      401
    );
  }

  // Verify password

  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError(
      'Invalid email or password',
      401
    );
  }

  // Check email verification

 if (!user.isEmailVerified) {
  return {
    requiresEmailVerification: true,

    user: {
      email: user.email,
      role: user.role,
    },

    verificationToken:
      generateVerificationToken(user),
  };
}

  // Generate access token

const tokens = await createTokens(user);

  return {
    requiresEmailVerification: false,

    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      isProfileComplete: user.isProfileComplete,
    },

    ...tokens,
  };
};