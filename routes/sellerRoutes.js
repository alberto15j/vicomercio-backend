import express from 'express';
import { auth } from '../middlewares/auth.js';
import {
  getSellerProducts,
  createSellerProduct,
  getSellerOrders,
  updateSellerStore
} from '../controllers/sellerController.js';
import { upload } from '../middlewares/upload.js';

const router = express.Router();

// Productos del vendedor
router.get('/products', auth, getSellerProducts);
router.post('/products', auth, upload.array('images', 5), createSellerProduct);

// Pedidos del vendedor
router.get('/orders', auth, getSellerOrders);

// ✅ PERFIL DEL NEGOCIO (CON IMAGEN)
router.put('/store', auth, upload.single('image'), updateSellerStore);

export default router;
