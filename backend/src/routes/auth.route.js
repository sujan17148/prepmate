import express from 'express';
import * as authControllers from '../controllers/auth.controllers.js';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
import { upload } from '../multer/multerUpload.js';
const router = express.Router();

router.post('/register', authControllers.registerUser);
router.post('/login', authControllers.login);
router.get('/me', verifyJwt, authControllers.getCurrentUser);
router.post('/token/refresh', authControllers.rotateToken);
router.post('/logout', verifyJwt, authControllers.logout);
router.put(
  '/profile',
  verifyJwt,
  upload.single(UPLOAD_FIELDS.PROFILE),
  authControllers.uploadProfilePicture,
);

export default router;
