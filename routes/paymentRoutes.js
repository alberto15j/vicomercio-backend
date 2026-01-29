import express from 'express';
import { auth } from '../middlewares/auth.js';

import {
  createPaymentIntent,
  simulatePaymentSuccess
} from '../controllers/paymentController.js';

import {
  savePaymentMethodSim,
  listPaymentMethodsSim,
  deletePaymentMethodSim
} from '../controllers/paymentSimController.js';

const router = express.Router();

// ===============================
// 💳 MÉTODOS DE PAGO (SIMULADOS)
// ===============================
router.post('/save', auth, savePaymentMethodSim);
router.get('/', auth, listPaymentMethodsSim);
router.post('/delete', auth, deletePaymentMethodSim);

// ===============================
// 💰 STRIPE / PAGO
// ===============================
router.post('/create-intent', auth, createPaymentIntent);

// 🔥 ESTA ES LA QUE TE FALTABA
router.post('/simulate-success', auth, simulatePaymentSuccess);

export default router;
