import express from 'express';
import * as authControllers from '../controllers/auth.controllers.js';
import {
  createUserSchema,
  updateUserPasswordSchema,
  updateUserProfileSchema,
  uplaodUserProfileSchema,
  userLoginSchema,
} from '../zodSchema/user.schema.js';
import { validate } from '../middlewares/validator.middlewares.js';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import { upload } from '../multer/multerUpload.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
const router = express.Router();

router.post('/register', validate({ schema: createUserSchema }), authControllers.registerUser);
router.post('/login', validate({ schema: userLoginSchema }), authControllers.login);
router.get('/me', verifyJwt, authControllers.getCurrentUser);
router.post('/token/refresh', authControllers.rotateToken);
router.post('/logout', verifyJwt, authControllers.logout);
router.put(
  '/profile',
  verifyJwt,
  upload.single(UPLOAD_FIELDS.PROFILE),
  validate({ schema: uplaodUserProfileSchema }),
  authControllers.uploadProfilePicture,
);
router.patch(
  '/change-password',
  verifyJwt,
  validate({ schema: updateUserPasswordSchema }),
  authControllers.updatePassword,
);
router.patch(
  '/change-profile',
  verifyJwt,
  validate({ schema: updateUserProfileSchema }),
  authControllers.updateProfile,
);

export default router;
