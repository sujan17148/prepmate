import express from 'express';
import * as authControllers from '../controllers/auth.controllers.js';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
import { upload } from '../multer/multerUpload.js';
import { validate } from '../middlewares/validator.middlewares.js';
import {
  createUserSchema,
  updateUserPasswordSchema,
  updateUserProfileSchema,
  uplaodUserProfileSchema,
  userLoginSchema,
} from '../database/zodSchema/user.schema.js';
const router = express.Router();

router.post('/register', validate(createUserSchema), authControllers.registerUser);
router.post('/login', validate(userLoginSchema), authControllers.login);
router.get('/me', verifyJwt, authControllers.getCurrentUser);
router.post('/token/refresh', authControllers.rotateToken);
router.post('/logout', verifyJwt, authControllers.logout);
router.put(
  '/profile',
  verifyJwt,
  upload.single(UPLOAD_FIELDS.PROFILE),
  validate(uplaodUserProfileSchema),
  authControllers.uploadProfilePicture,
);
router.patch(
  '/change-password',
  verifyJwt,
  validate(updateUserPasswordSchema),
  authControllers.updatePassword,
);
router.patch(
  '/change-profile',
  verifyJwt,
  validate(updateUserProfileSchema),
  authControllers.updateProfile,
);

export default router;
