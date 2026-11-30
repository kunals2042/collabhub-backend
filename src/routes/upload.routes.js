import express from 'express';

import {
  authenticate,
} from '../middleware/auth.middleware.js';

import {
  uploadProfileImage,
} from '../middleware/upload.middleware.js';

import {
  uploadImage,
  removeImage,
} from '../controllers/upload.controller.js';

const router = express.Router();

router.post(
  '/profile-image',
  authenticate,
  uploadProfileImage,
  uploadImage
);

router.delete(
  '/profile-image',
  authenticate,
  removeImage
);

export default router;