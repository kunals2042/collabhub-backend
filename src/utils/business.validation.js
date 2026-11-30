import { AppError } from './AppError.js';

import {
  BUSINESS_INDUSTRIES,
  BUSINESS_GOALS,
  BUSINESS_BUDGETS,
  MAX_DESCRIPTION_LENGTH,
} from '../constants/business.constants.js';

import {
  SOCIAL_PLATFORMS,
  COLLABORATION_TYPES,
} from '../constants/creator.constants.js';

export const validateBusinessProfile = (body) => {
  const {
    businessName,
    website,
    description,
    location,
    industry,
    goals,
    budget,
    platforms,
    collaborationTypes,
  } = body || {};

  // Business name

  if (
    typeof businessName !== 'string' ||
    businessName.trim().length < 2 ||
    businessName.trim().length > 100
  ) {
    throw new AppError(
      'Please enter a valid business name',
      400
    );
  }

  // Website

  let normalizedWebsite = null;

  if (website !== undefined && website !== null) {
    if (
      typeof website !== 'string' ||
      website.trim().length > 300
    ) {
      throw new AppError(
        'Please enter a valid website',
        400
      );
    }

    if (website.trim()) {
      try {
        const websiteValue = website.trim();

        const url = new URL(
          /^[a-z][a-z\d+.-]*:/i.test(websiteValue)
            ? websiteValue
            : `https://${websiteValue}`
        );

        if (
          !['http:', 'https:'].includes(url.protocol) ||
          !url.hostname.includes('.') ||
          url.username ||
          url.password
        ) {
          throw new Error('Invalid URL');
        }

        normalizedWebsite = url.href;
      } catch {
        throw new AppError(
          'Please enter a valid website',
          400
        );
      }
    }
  }

  // Description

  if (
    description !== undefined &&
    description !== null &&
    (
      typeof description !== 'string' ||
      description.trim().length >
        MAX_DESCRIPTION_LENGTH
    )
  ) {
    throw new AppError(
      'Description cannot exceed 250 characters',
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

  // Industry

  if (!BUSINESS_INDUSTRIES.includes(industry)) {
    throw new AppError(
      'Please select a valid industry',
      400
    );
  }

  // Business goals

  if (
    !Array.isArray(goals) ||
    goals.length === 0 ||
    goals.length > BUSINESS_GOALS.length ||
    !goals.every((goal) =>
      BUSINESS_GOALS.includes(goal)
    )
  ) {
    throw new AppError(
      'Please select valid business goals',
      400
    );
  }

  if (new Set(goals).size !== goals.length) {
    throw new AppError(
      'Duplicate business goals are not allowed',
      400
    );
  }

  // Budget

  if (!BUSINESS_BUDGETS.includes(budget)) {
    throw new AppError(
      'Please select a valid budget',
      400
    );
  }

  // Preferred platforms

  if (
    !Array.isArray(platforms) ||
    platforms.length === 0 ||
    platforms.length > SOCIAL_PLATFORMS.length ||
    !platforms.every((platform) =>
      SOCIAL_PLATFORMS.includes(platform)
    )
  ) {
    throw new AppError(
      'Please select valid social platforms',
      400
    );
  }

  if (new Set(platforms).size !== platforms.length) {
    throw new AppError(
      'Duplicate platforms are not allowed',
      400
    );
  }

  // Collaboration types

  if (
    !Array.isArray(collaborationTypes) ||
    collaborationTypes.length === 0 ||
    collaborationTypes.length >
      COLLABORATION_TYPES.length ||
    !collaborationTypes.every((type) =>
      COLLABORATION_TYPES.includes(type)
    )
  ) {
    throw new AppError(
      'Please select valid collaboration types',
      400
    );
  }

  if (
    new Set(collaborationTypes).size !==
    collaborationTypes.length
  ) {
    throw new AppError(
      'Duplicate collaboration types are not allowed',
      400
    );
  }

  return {
    businessName: businessName.trim(),
    website: normalizedWebsite,
    description: description?.trim() || null,
    location: location.trim(),
    industry,
    goals,
    budget,
    platforms,
    collaborationTypes,
  };
};