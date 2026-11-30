import {
  createBusinessProfile,
  getBusinessProfile,
  updateBusinessProfile,
} from '../services/business.service.js';

import {
  validateBusinessProfile,
} from '../utils/business.validation.js';

// Create profile

export const createProfile = async (req, res, next) => {
  try {
    const profileData = validateBusinessProfile(
      req.body
    );

    const profile = await createBusinessProfile(
      req.user.id,
      profileData
    );

    return res.status(201).json({
      success: true,

      message: 'Business profile created successfully',

      data: {
        profile,
        isProfileComplete: true,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get profile

export const getProfile = async (req, res, next) => {
  try {
    const profile = await getBusinessProfile(
      req.user.id
    );

    return res.status(200).json({
      success: true,

      message: 'Business profile fetched successfully',

      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// Update profile

export const updateProfile = async (req, res, next) => {
  try {
    const profileData = validateBusinessProfile(
      req.body
    );

    const profile = await updateBusinessProfile(
      req.user.id,
      profileData
    );

    return res.status(200).json({
      success: true,

      message: 'Business profile updated successfully',

      data: profile,
    });
  } catch (error) {
    next(error);
  }
};