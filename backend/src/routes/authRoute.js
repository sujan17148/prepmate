import express from 'express';
import * as authControllers from '../controllers/authControllers.js';
import { verifyJwt } from '../middlewares/authMiddlewares.js';
// import { upload } from '../middleware/multerUploadService.js';
// import { uploadAvatar } from '../controllers/uploadAvatar.js';
const router = express.Router();

router.post('/register', authControllers.registerUser);
router.post('/login', authControllers.login);
router.get('/me', verifyJwt, authControllers.getCurrentUser);
router.post('/token/refresh', authControllers.rotateToken);
router.post('/logout',authControllers.logout)
// router.post('/upload', upload.single('profile_picture'), uploadAvatar);

export default router;
