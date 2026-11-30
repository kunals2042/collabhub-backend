export const USER_ROLES = {
  CREATOR: 'creator',
  BUSINESS: 'business',
};

export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_MAX_BYTES = 72;

export const SALT_ROUNDS = 12;

export const OTP_LENGTH = 6;

export const OTP_EXPIRY_MINUTES = 5;

export const OTP_MAX_ATTEMPTS = 5;

export const OTP_RESEND_COOLDOWN_SECONDS = 30;

export const OTP_MAX_SENDS_PER_HOUR = 5;

export const OTP_SEND_WINDOW_MS = 60 * 60 * 1000;
export const ACCESS_TOKEN_EXPIRY = '15m';

export const JWT_ISSUER = 'collabhub-api';

export const JWT_AUDIENCE = 'collabhub-app';
export const REFRESH_TOKEN_EXPIRY_DAYS = 30;
export const VERIFICATION_TOKEN_EXPIRY = '30m';

export const VERIFICATION_TOKEN_AUDIENCE =
  'collabhub-email-verification';