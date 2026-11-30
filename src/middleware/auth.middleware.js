import prisma from '../config/database.js';

import {
    verifyAccessToken,
    verifyVerificationToken,
} from '../utils/token.js';

import { AppError } from '../utils/AppError.js';

export const authenticate = async (
    req,
    res,
    next
) => {
    try {
        const authorization = req.headers.authorization;

        if (
            !authorization ||
            !authorization.startsWith('Bearer ')
        ) {
            throw new AppError(
                'Authentication required',
                401
            );
        }

        const token = authorization.split(' ')[1];

        let decoded;

        try {
            decoded = verifyAccessToken(token);
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new AppError(
                    'Access token expired',
                    401
                );
            }

            if (
                error.name === 'JsonWebTokenError' ||
                error.name === 'NotBeforeError'
            ) {
                throw new AppError(
                    'Invalid access token',
                    401
                );
            }

            throw error;
        }

        if (
            typeof decoded.sub !== 'string' ||
            !decoded.sub
        ) {
            throw new AppError(
                'Invalid access token',
                401
            );
        }

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.sub,
            },

            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                isEmailVerified: true,
                isProfileComplete: true,
                authVersion: true,
            },
        });

        if (!user || !user.isEmailVerified) {
            throw new AppError(
                'Invalid or inactive account',
                401
            );
        }
        if (
            (decoded.authVersion ?? 0) !== user.authVersion
        ) {
            throw new AppError(
                'Session expired. Please log in again',
                401
            );
        }
        const { authVersion, ...userDetails } = user;

        req.user = userDetails;

        next();
    } catch (error) {
        next(error);
    }
};
export const authenticateVerification = async (
    req,
    res,
    next
) => {
    try {
        const authorization = req.headers.authorization;

        if (
            !authorization ||
            !authorization.startsWith('Bearer ')
        ) {
            throw new AppError(
                'Verification token required',
                401
            );
        }

        const token = authorization.split(' ')[1];

        let decoded;

        try {
            decoded = verifyVerificationToken(token);
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new AppError(
                    'Verification session expired. Please log in again',
                    401
                );
            }

            if (
                error.name === 'JsonWebTokenError' ||
                error.name === 'NotBeforeError'
            ) {
                throw new AppError(
                    'Invalid verification token',
                    401
                );
            }

            throw error;
        }

        if (
            typeof decoded.sub !== 'string' ||
            decoded.purpose !== 'email-verification'
        ) {
            throw new AppError(
                'Invalid verification token',
                401
            );
        }

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.sub,
            },

            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                isEmailVerified: true,
                isProfileComplete: true,
            },
        });

        if (!user || user.isEmailVerified) {
            throw new AppError(
                'Invalid verification session',
                401
            );
        }

        req.verificationUser = user;

        next();
    } catch (error) {
        next(error);
    }
};