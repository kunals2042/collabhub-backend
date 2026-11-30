import {
  createCreatorProfile,
  getCreatorProfile,
  updateCreatorProfile,
} from '../services/creator.service.js';

import {
  validateCreatorProfile,
} from '../utils/creator.validation.js';

// Create profile

export const createProfile = async (req, res, next) => {
  try {
    const profileData = validateCreatorProfile(
      req.body
    );

    const profile = await createCreatorProfile(
      req.user.id,
      profileData
    );

    return res.status(201).json({
      success: true,

      message: 'Creator profile created successfully',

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
    const profile = await getCreatorProfile(
      req.user.id
    );

    return res.status(200).json({
      success: true,

      message: 'Creator profile fetched successfully',

      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// Update profile

export const updateProfile = async (req, res, next) => {
  try {
    const profileData = validateCreatorProfile(
      req.body
    );

    const profile = await updateCreatorProfile(
      req.user.id,
      profileData
    );

    return res.status(200).json({
      success: true,

      message: 'Creator profile updated successfully',

      data: profile,
    });
  } catch (error) {
    next(error);
  }
};