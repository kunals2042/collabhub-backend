import { AppError } from './AppError.js';

import {
  CREATOR_CATEGORIES,
  SOCIAL_PLATFORMS,
  COLLABORATION_TYPES,
  MAX_CREATOR_CATEGORIES,
  MAX_BIO_LENGTH,
} from '../constants/creator.constants.js';

export const validateCreatorProfile = (body) => {
  const {
    displayName,
    bio,
    location,
    categories,
    socials,
    preferences,
  } = body || {};

  // Display name

  if (
    typeof displayName !== 'string' ||
    displayName.trim().length < 2 ||
    displayName.trim().length > 100
  ) {
    throw new AppError(
      'Please enter a valid display name',
      400
    );
  }

  // Bio

  if (
    bio !== undefined &&
    bio !== null &&
    (
      typeof bio !== 'string' ||
      bio.trim().length > MAX_BIO_LENGTH
    )
  ) {
    throw new AppError(
      'Bio cannot exceed 250 characters',
      400
    );
  }

  // Location

  if (
    typeof location !== 'string' ||
    !location.trim() ||
    location.trim().length > 150
  ) {
    throw new AppError(
      'Please enter a valid location',
      400
    );
  }

  // Categories

  if (
    !Array.isArray(categories) ||
    categories.length === 0 ||
    categories.length > MAX_CREATOR_CATEGORIES ||
    !categories.every((category) =>
      CREATOR_CATEGORIES.includes(category)
    )
  ) {
    throw new AppError(
      'Please select between 1 and 5 valid categories',
      400
    );
  }

  if (new Set(categories).size !== categories.length) {
    throw new AppError(
      'Duplicate categories are not allowed',
      400
    );
  }

  // Social media accounts

  if (
    !Array.isArray(socials) ||
    socials.length === 0 ||
    socials.length > SOCIAL_PLATFORMS.length
  ) {
    throw new AppError(
      'Please add at least one social media account',
      400
    );
  }

  const selectedPlatforms = [];

  for (const social of socials) {
    if (
      !social ||
      !SOCIAL_PLATFORMS.includes(social.platform)
    ) {
      throw new AppError(
        'Invalid social media platform',
        400
      );
    }

    if (
      typeof social.username !== 'string' ||
      !social.username.trim() ||
      social.username.trim().length > 300
    ) {
      throw new AppError(
        'Please enter a valid social media username',
        400
      );
    }

    if (selectedPlatforms.includes(social.platform)) {
      throw new AppError(
        'Duplicate social media platforms are not allowed',
        400
      );
    }

    selectedPlatforms.push(social.platform);
  }

  // Collaboration preferences

  if (
    !Array.isArray(preferences) ||
    preferences.length === 0 ||
    preferences.length > COLLABORATION_TYPES.length ||
    !preferences.every((preference) =>
      COLLABORATION_TYPES.includes(preference)
    )
  ) {
    throw new AppError(
      'Please select valid collaboration preferences',
      400
    );
  }

  if (new Set(preferences).size !== preferences.length) {
    throw new AppError(
      'Duplicate preferences are not allowed',
      400
    );
  }

  return {
    displayName: displayName.trim(),

    bio: bio?.trim() || null,

    location: location.trim(),

    categories,

    socials: socials.map((social) => ({
      platform: social.platform,
      username: social.username.trim(),
    })),

    preferences,
  };
};