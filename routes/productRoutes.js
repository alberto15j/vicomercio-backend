// routes/productRoutes.js
import express from 'express';
import { auth } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';
import { resizeImages } from '../middlewares/resizeImages.js';
import { 
  createProduct, 
  getProducts, 
  getProductById, 
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post(
  '/',
  auth,
  upload.array('images', 5), // SUBE HASTA 5 IMÁGENES
  resizeImages,              // REDIMENSIONA TODAS
  createProduct              // GUARDA EN BD
);

router.put(
  '/:id',
  auth,
  upload.array('images', 5),
  resizeImages,
  updateProduct
);

router.delete('/:id', auth, deleteProduct);

export default router;
