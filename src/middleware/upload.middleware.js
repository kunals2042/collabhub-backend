import multer from 'multer';

import { AppError } from '../utils/AppError.js';

import {
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
  PROFILE_IMAGE_FIELD,
} from '../constants/upload.constants.js';

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
    fields: 0,
    parts: 2,
  },

  fileFilter: (req, file, callback) => {
    if (
      !ALLOWED_IMAGE_TYPES.includes(file.mimetype)
    ) {
      return callback(
        new AppError(
          'Only JPEG, PNG and WebP images are allowed',
          400
        )
      );
    }

    callback(null, true);
  },
});

export const uploadProfileImage = (
  req,
  res,
  next
) => {
  upload.single(PROFILE_IMAGE_FIELD)(
    req,
    res,
    (error) => {
      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return next(
            new AppError(
              'Image size cannot exceed 5 MB',
              413
            )
          );
        }

        return next(
          new AppError(
            'Invalid image upload request',
            400
          )
        );
      }

      if (error) {
        return next(error);
      }

      if (!req.file) {
        return next(
          new AppError(
            'Please select an image',
            400
          )
        );
      }

      next();
    }
  );
};