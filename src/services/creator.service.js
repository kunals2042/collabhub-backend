import prisma from '../config/database.js';

import { AppError } from '../utils/AppError.js';

// Create Creator profile

export const createCreatorProfile = async (
  userId,
  profileData
) => {
  const existingProfile =
    await prisma.creatorProfile.findUnique({
      where: {
        userId,
      },
    });

  if (existingProfile) {
    throw new AppError(
      'Creator profile already exists',
      409
    );
  }

  const { socials, ...basicDetails } = profileData;

  try {
    return await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`
  SELECT id FROM users
  WHERE id = ${userId}
  FOR UPDATE
`;

const media = await tx.profileMedia.findUnique({
  where: {
    userId,
  },
});
      const profile = await tx.creatorProfile.create({
     data: {
  userId,

  ...basicDetails,

  profileImage: media?.imageUrl || null,

  socials: {
    create: socials,
  },
},

        include: {
          socials: true,
        },
      });

      await tx.user.update({
        where: {
          id: userId,
        },

        data: {
          isProfileComplete: true,
        },
      });

      return profile;
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new AppError(
        'Creator profile already exists',
        409
      );
    }

    throw error;
  }
};

// Get Creator profile

export const getCreatorProfile = async (userId) => {
  const profile = await prisma.creatorProfile.findUnique({
    where: {
      userId,
    },

    include: {
      socials: true,
    },
  });

  if (!profile) {
    throw new AppError(
      'Creator profile not found',
      404
    );
  }

  return profile;
};

// Update Creator profile

export const updateCreatorProfile = async (
  userId,
  profileData
) => {
  const existingProfile =
    await prisma.creatorProfile.findUnique({
      where: {
        userId,
      },
    });

  if (!existingProfile) {
    throw new AppError(
      'Creator profile not found',
      404
    );
  }

  const { socials, ...basicDetails } = profileData;

  const profile = await prisma.creatorProfile.update({
    where: {
      userId,
    },

    data: {
      ...basicDetails,

      socials: {
        deleteMany: {},

        create: socials,
      },
    },

    include: {
      socials: true,
    },
  });

  return profile;
};