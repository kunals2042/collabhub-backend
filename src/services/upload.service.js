import sharp from 'sharp';

import { randomUUID } from 'node:crypto';

import cloudinary from '../config/cloudinary.js';

import prisma from '../config/database.js';

import { AppError } from '../utils/AppError.js';

import {
  MAX_IMAGE_WIDTH,
  MAX_IMAGE_HEIGHT,
  MAX_INPUT_PIXELS,
  IMAGE_QUALITY,
  ALLOWED_IMAGE_FORMATS,
} from '../constants/upload.constants.js';

import {
  USER_ROLES,
} from '../constants/auth.constants.js';

// Process and compress image

const processImage = async (buffer) => {
  try {
    const image = sharp(buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
    });

    const metadata = await image.metadata();

    if (
      !ALLOWED_IMAGE_FORMATS.includes(metadata.format)
    ) {
      throw new AppError(
        'Unsupported image format',
        400
      );
    }

    if (metadata.pages > 1) {
      throw new AppError(
        'Animated images are not supported',
        400
      );
    }

    return await image
      .rotate()
      .resize({
        width: MAX_IMAGE_WIDTH,
        height: MAX_IMAGE_HEIGHT,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({
        quality: IMAGE_QUALITY,
      })
      .toBuffer();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      'Invalid or unsupported image',
      400
    );
  }
};

// Upload image to Cloudinary

const uploadToCloudinary = (buffer, publicId) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        public_id: publicId,
        overwrite: false,
      },

      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError(
              'Unable to upload image',
              502
            )
          );
        }

        resolve(result);
      }
    );

    stream.on('error', () => {
      reject(
        new AppError('Unable to upload image', 502)
      );
    });

    stream.end(buffer);
  });
};

// Delete old or unused image

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true,
    });
  } catch (error) {
    console.error(
      'Cloudinary image cleanup failed:',
      publicId
    );
  }
};

// Upload and save profile image

export const saveProfileImage = async (
  user,
  file
) => {
  const processedImage = await processImage(
    file.buffer
  );

  const environment =
    process.env.NODE_ENV || 'development';

  const publicId =
    `collabhub/${environment}/profiles/` +
    randomUUID();

  const uploadedImage = await uploadToCloudinary(
    processedImage,
    publicId
  );

  let previousMedia = null;

  try {
    await prisma.$transaction(async (tx) => {
      // Lock the user record to serialize image changes

      await tx.$queryRaw`
        SELECT id FROM users
        WHERE id = ${user.id}
        FOR UPDATE
      `;

      previousMedia =
        await tx.profileMedia.findUnique({
          where: {
            userId: user.id,
          },
        });

      await tx.profileMedia.upsert({
        where: {
          userId: user.id,
        },

        create: {
          userId: user.id,
          imageUrl: uploadedImage.secure_url,
          publicId: uploadedImage.public_id,
        },

        update: {
          imageUrl: uploadedImage.secure_url,
          publicId: uploadedImage.public_id,
        },
      });

      if (user.role === USER_ROLES.CREATOR) {
        await tx.creatorProfile.updateMany({
          where: {
            userId: user.id,
          },

          data: {
            profileImage: uploadedImage.secure_url,
          },
        });
      }

      if (user.role === USER_ROLES.BUSINESS) {
        await tx.businessProfile.updateMany({
          where: {
            userId: user.id,
          },

          data: {
            logo: uploadedImage.secure_url,
          },
        });
      }
    });
  } catch (error) {
    await deleteCloudinaryImage(
      uploadedImage.public_id
    );

    throw error;
  }

  if (previousMedia) {
    await deleteCloudinaryImage(
      previousMedia.publicId
    );
  }

  return {
    imageUrl: uploadedImage.secure_url,
    width: uploadedImage.width,
    height: uploadedImage.height,
    format: uploadedImage.format,
    size: uploadedImage.bytes,
  };
};
export const removeProfileImage = async (user) => {
  let existingMedia = null;

  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT id FROM users
      WHERE id = ${user.id}
      FOR UPDATE
    `;

    existingMedia = await tx.profileMedia.findUnique({
      where: {
        userId: user.id,
      },
    });

    await tx.profileMedia.deleteMany({
      where: {
        userId: user.id,
      },
    });

    if (user.role === USER_ROLES.CREATOR) {
      await tx.creatorProfile.updateMany({
        where: {
          userId: user.id,
        },

        data: {
          profileImage: null,
        },
      });
    }

    if (user.role === USER_ROLES.BUSINESS) {
      await tx.businessProfile.updateMany({
        where: {
          userId: user.id,
        },

        data: {
          logo: null,
        },
      });
    }
  });

  if (existingMedia) {
    await deleteCloudinaryImage(
      existingMedia.publicId
    );
  }

  return {
    imageUrl: null,
  };
};