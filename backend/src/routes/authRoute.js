import express from 'express';
import * as authControllers from '../controllers/authControllers.js';
// import { upload } from '../middleware/multerUploadService.js';
// import { uploadAvatar } from '../controllers/uploadAvatar.js';
const router = express.Router();

router.post('/register', authControllers.registerUser);
router.post('/login', authControllers.login);
router.post('/token/refresh', authControllers.rotateToken);
// router.post('/upload', upload.single('profile_picture'), uploadAvatar);

export default router;
