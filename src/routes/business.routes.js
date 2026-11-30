import express from 'express';

import {
  createProfile,
  getProfile,
  updateProfile,
} from '../controllers/business.controller.js';

import {
  authenticate,
} from '../middleware/auth.middleware.js';

import {
  authorizeRole,
} from '../middleware/role.middleware.js';

import {
  USER_ROLES,
} from '../constants/auth.constants.js';

const router = express.Router();

router.use(
  authenticate,
  authorizeRole(USER_ROLES.BUSINESS)
);

router.post('/profile', createProfile);

router.get('/profile', getProfile);

router.put('/profile', updateProfile);

export default router;