import {
  randomInt,
  createHmac,
  timingSafeEqual,
} from 'node:crypto';

import {
  OTP_LENGTH,
} from '../constants/auth.constants.js';

export const generateOtp = () => {
  return randomInt(0, 10 ** OTP_LENGTH)
    .toString()
    .padStart(OTP_LENGTH, '0');
};

export const hashOtp = (userId, otp) => {
  if (!process.env.OTP_SECRET) {
    throw new Error('OTP_SECRET is not configured');
  }

  return createHmac(
    'sha256',
    process.env.OTP_SECRET
  )
    .update(`${userId}:${otp}`)
    .digest('hex');
};

export const compareOtp = (
  userId,
  otp,
  storedHash
) => {
  const generatedHash = hashOtp(userId, otp);

  const generatedBuffer = Buffer.from(
    generatedHash,
    'hex'
  );

  const storedBuffer = Buffer.from(
    storedHash,
    'hex'
  );

  if (
    generatedBuffer.length !== storedBuffer.length
  ) {
    return false;
  }

  return timingSafeEqual(
    generatedBuffer,
    storedBuffer
  );
};