import bcrypt from 'bcrypt';

import prisma from '../config/database.js';

import { AppError } from '../utils/AppError.js';

import {
  generateOtp,
  hashOtp,
  compareOtp,
} from '../utils/otp.js';

import {
  SALT_ROUNDS,
  OTP_EXPIRY_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_MAX_SENDS_PER_HOUR,
  OTP_SEND_WINDOW_MS,
} from '../constants/auth.constants.js';

import {
  sendPasswordResetEmail,
} from './email.service.js';

export const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  // Do not reveal whether an account exists.

  if (!user || !user.isEmailVerified) {
    return;
  }

  const now = new Date();

  const existingReset =
    await prisma.passwordReset.findUnique({
      where: {
        userId: user.id,
      },
    });

  let sendCount = 1;
  let windowStartAt = now;

  if (existingReset) {
    const elapsedSeconds =
      (now.getTime() -
        existingReset.lastSentAt.getTime()) /
      1000;

    if (
      elapsedSeconds <
      OTP_RESEND_COOLDOWN_SECONDS
    ) {
      return;
    }

    const elapsedWindow =
      now.getTime() -
      existingReset.windowStartAt.getTime();

    if (elapsedWindow < OTP_SEND_WINDOW_MS) {
      if (
        existingReset.sendCount >=
        OTP_MAX_SENDS_PER_HOUR
      ) {
        return;
      }

      sendCount = existingReset.sendCount + 1;

      windowStartAt =
        existingReset.windowStartAt;
    }
  }

  const otp = generateOtp();

  const otpHash = hashOtp(
    `password-reset:${user.id}`,
    otp
  );

  const expiresAt = new Date(
    now.getTime() +
      OTP_EXPIRY_MINUTES * 60 * 1000
  );

  const resetData = {
    otpHash,
    expiresAt,
    attempts: 0,
    lastSentAt: now,
    sendCount,
    windowStartAt,
  };

  if (existingReset) {
    const result =
      await prisma.passwordReset.updateMany({
        where: {
          id: existingReset.id,
          lastSentAt: existingReset.lastSentAt,
        },

        data: resetData,
      });

    if (result.count !== 1) {
      return;
    }
  } else {
    try {
      await prisma.passwordReset.create({
        data: {
          userId: user.id,
          ...resetData,
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        return;
      }

      throw error;
    }
  }

  try {
    await sendPasswordResetEmail(email, otp);
  } catch (error) {
    console.error(
      'Password reset email failed:',
      error.code || error.name
    );
  }
};

export const resetPassword = async (userData) => {
  const { email, otp, newPassword } = userData;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isEmailVerified) {
    throw new AppError(
      'Invalid or expired reset code',
      400
    );
  }

  const reset = await prisma.passwordReset.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!reset || reset.expiresAt <= new Date()) {
    throw new AppError(
      'Invalid or expired reset code',
      400
    );
  }

  if (reset.attempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError(
      'Maximum verification attempts reached',
      429
    );
  }

  const isOtpValid = compareOtp(
    `password-reset:${user.id}`,
    otp,
    reset.otpHash
  );

  const activeReset = {
    id: reset.id,
    otpHash: reset.otpHash,
    lastSentAt: reset.lastSentAt,

    expiresAt: {
      gt: new Date(),
    },

    attempts: {
      lt: OTP_MAX_ATTEMPTS,
    },
  };

  if (!isOtpValid) {
    await prisma.passwordReset.updateMany({
      where: activeReset,

      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new AppError(
      'Invalid or expired reset code',
      400
    );
  }

  const passwordHash = await bcrypt.hash(
    newPassword,
    SALT_ROUNDS
  );

  await prisma.$transaction(async (tx) => {
    const result = await tx.passwordReset.deleteMany({
      where: {
        ...activeReset,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (result.count !== 1) {
      throw new AppError(
        'Reset code is no longer valid',
        400
      );
    }

    await tx.user.update({
      where: {
        id: user.id,
      },

      data: {
        passwordHash,

        authVersion: {
          increment: 1,
        },
      },
    });

    await tx.refreshToken.deleteMany({
      where: {
        userId: user.id,
      },
    });
  });
};