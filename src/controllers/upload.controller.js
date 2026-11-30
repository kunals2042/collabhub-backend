import {
  saveProfileImage,
  removeProfileImage,
} from '../services/upload.service.js';

export const uploadImage = async (
  req,
  res,
  next
) => {
  try {
    const result = await saveProfileImage(
      req.user,
      req.file
    );

    return res.status(200).json({
      success: true,
      message: 'Profile image uploaded successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeImage = async (
  req,
  res,
  next
) => {
  try {
    const result = await removeProfileImage(
      req.user
    );

    return res.status(200).json({
      success: true,
      message: 'Profile image removed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};