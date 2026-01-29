import express from 'express';
import { listCategories, createCategory } from '../controllers/categoryController.js';
const router = express.Router();
router.get('/', listCategories);
router.post('/', createCategory);
export default router;
