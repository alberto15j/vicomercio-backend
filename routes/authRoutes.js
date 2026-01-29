import express from 'express';
import { register, login, forgotPassword, verifyCode, resetPassword } from '../controllers/authController.js';
const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.post('/forgot', forgotPassword);
router.post('/verify-code', verifyCode);
router.post('/reset-password', resetPassword);
export default router;
