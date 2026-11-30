import prisma from '../config/database.js';

import { AppError } from '../utils/AppError.js';

import {
  generateOtp,
  hashOtp,
  compareOtp,
} from '../utils/otp.js';

import {
  OTP_EXPIRY_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_MAX_SENDS_PER_HOUR,
  OTP_SEND_WINDOW_MS,
} from '../constants/auth.constants.js';

import {
  sendVerificationEmail,
} from './email.service.js';

export const issueEmailOtp = async (user) => {
  if (user.isEmailVerified) {
    throw new AppError(
      'Email is already verified',
      400
    );
  }

  const now = new Date();

  const existingVerification =
    await prisma.emailVerification.findUnique({
      where: {
        userId: user.id,
      },
    });

  let sendCount = 1;
  let windowStartAt = now;

  if (existingVerification) {
    const elapsedSeconds =
      (now.getTime() -
        existingVerification.lastSentAt.getTime()) /
      1000;

    if (
      elapsedSeconds <
      OTP_RESEND_COOLDOWN_SECONDS
    ) {
      throw new AppError(
        'Please wait before requesting another OTP',
        429
      );
    }

    const elapsedWindow =
      now.getTime() -
      existingVerification.windowStartAt.getTime();

    if (elapsedWindow < OTP_SEND_WINDOW_MS) {
      if (
        existingVerification.sendCount >=
        OTP_MAX_SENDS_PER_HOUR
      ) {
        throw new AppError(
          'OTP request limit reached. Please try again later',
          429
        );
      }

      sendCount =
        existingVerification.sendCount + 1;

      windowStartAt =
        existingVerification.windowStartAt;
    }
  }

  // Generate a secure OTP

  const otp = generateOtp();

  const otpHash = hashOtp(user.id, otp);

  const expiresAt = new Date(
    now.getTime() +
      OTP_EXPIRY_MINUTES * 60 * 1000
  );

  const verificationData = {
    otpHash,
    expiresAt,
    attempts: 0,
    lastSentAt: now,
    sendCount,
    windowStartAt,
  };

  // Store or replace the verification record

  if (existingVerification) {
    const result =
      await prisma.emailVerification.updateMany({
        where: {
          id: existingVerification.id,
          lastSentAt:
            existingVerification.lastSentAt,
        },

        data: verificationData,
      });

    if (result.count !== 1) {
      throw new AppError(
        'Another OTP request is being processed',
        429
      );
    }
  } else {
    try {
      await prisma.emailVerification.create({
        data: {
          userId: user.id,
          ...verificationData,
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new AppError(
          'Another OTP request is being processed',
          429
        );
      }

      throw error;
    }
  }

  // Send the original OTP through email

  try {
    await sendVerificationEmail(
      user.email,
      otp
    );
  } catch (error) {
    console.error(
      'Verification email delivery failed:',
      error.code || error.name
    );

    throw new AppError(
      'Unable to send verification email. Please request another code later',
      503
    );
  }

  return {
    expiresInSeconds:
      OTP_EXPIRY_MINUTES * 60,

    resendAfterSeconds:
      OTP_RESEND_COOLDOWN_SECONDS,
  };
};

export const verifyEmailOtp = async (
  email,
  otp
) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new AppError(
      'Invalid verification request',
      400
    );
  }

  if (user.isEmailVerified) {
    throw new AppError(
      'Email is already verified',
      400
    );
  }

  const verification =
    await prisma.emailVerification.findUnique({
      where: {
        userId: user.id,
      },
    });

  if (!verification) {
    throw new AppError(
      'Please request a verification code',
      400
    );
  }

  if (verification.expiresAt <= new Date()) {
    throw new AppError(
      'OTP has expired. Please request a new code',
      400
    );
  }

  if (
    verification.attempts >= OTP_MAX_ATTEMPTS
  ) {
    throw new AppError(
      'Maximum verification attempts reached',
      429
    );
  }

  const isValidOtp = compareOtp(
    user.id,
    otp,
    verification.otpHash
  );

  const activeVerification = {
    id: verification.id,
    otpHash: verification.otpHash,
    lastSentAt: verification.lastSentAt,

    expiresAt: {
      gt: new Date(),
    },

    attempts: {
      lt: OTP_MAX_ATTEMPTS,
    },
  };

  if (!isValidOtp) {
    await prisma.emailVerification.updateMany({
      where: activeVerification,

      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new AppError(
      'Invalid verification code',
      400
    );
  }

  // Complete verification atomically

  await prisma.$transaction(async (tx) => {
    const result =
      await tx.emailVerification.deleteMany({
        where: activeVerification,
      });

    if (result.count !== 1) {
      throw new AppError(
        'Verification code is no longer valid',
        400
      );
    }

    await tx.user.update({
      where: {
        id: user.id,
      },

      data: {
        isEmailVerified: true,
      },
    });
  });

  return {
    isEmailVerified: true,
  };
};