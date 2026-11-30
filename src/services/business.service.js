import prisma from '../config/database.js';

import { AppError } from '../utils/AppError.js';

// Create Business profile

export const createBusinessProfile = async (
    userId,
    profileData
) => {
    const existingProfile =
        await prisma.businessProfile.findUnique({
            where: {
                userId,
            },
        });

    if (existingProfile) {
        throw new AppError(
            'Business profile already exists',
            409
        );
    }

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
            const profile = await tx.businessProfile.create({

                data: {
                    userId,

                    ...profileData,

                    logo: media?.imageUrl || null,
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
                'Business profile already exists',
                409
            );
        }

        throw error;
    }
};

// Get Business profile

export const getBusinessProfile = async (userId) => {
    const profile =
        await prisma.businessProfile.findUnique({
            where: {
                userId,
            },
        });

    if (!profile) {
        throw new AppError(
            'Business profile not found',
            404
        );
    }

    return profile;
};

// Update Business profile

export const updateBusinessProfile = async (
    userId,
    profileData
) => {
    const existingProfile =
        await prisma.businessProfile.findUnique({
            where: {
                userId,
            },
        });

    if (!existingProfile) {
        throw new AppError(
            'Business profile not found',
            404
        );
    }

    const profile = await prisma.businessProfile.update({
        where: {
            userId,
        },

        data: profileData,
    });

    return profile;
};