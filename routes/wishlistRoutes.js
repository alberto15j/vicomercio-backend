import express from 'express';
import { auth } from '../middlewares/auth.js';
import { addToWishlist, removeFromWishlist, getWishlist } from '../controllers/wishlistController.js';
const router = express.Router();
router.post('/add', auth, addToWishlist);
router.post('/remove', auth, removeFromWishlist);
router.get('/', auth, getWishlist);
export default router;
