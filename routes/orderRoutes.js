import express from 'express';
import { auth } from '../middlewares/auth.js';
import {
  checkout,
  getOrders,
  getOrderById,
  getOrdersBySeller,
  confirmPayment,
  prepareOrder
} from '../controllers/orderController.js';

const router = express.Router();

router.get('/seller', auth, getOrdersBySeller);

router.put('/seller/prepare/:orderId', auth, prepareOrder);


// Crear pedido (checkout)
router.post('/', auth, checkout);

// Confirmar pago
router.post('/confirm-payment', auth, confirmPayment);

// Obtener todos los pedidos del cliente
router.get('/', auth, getOrders);

// Obtener pedido por ID
router.get('/:id', auth, getOrderById);

export default router;
