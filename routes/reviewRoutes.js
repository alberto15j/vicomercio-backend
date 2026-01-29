import express from 'express';
import { auth } from '../middlewares/auth.js';
import { createReview, getProductReviews } from '../controllers/reviewController.js';
const router = express.Router();
router.post('/create', auth, createReview);
router.get('/:id', getProductReviews);
export default router;
