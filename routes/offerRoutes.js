import express from 'express';
import { auth } from '../middlewares/auth.js';
import {
  setOffer,
  listOffers,
  removeOffer
} from '../controllers/offerController.js';

const router = express.Router();

// Listar ofertas activas
router.get('/', listOffers);

// Crear o actualizar oferta
router.put('/:id', auth, setOffer);

// Eliminar oferta (RESTful DELETE)
router.delete('/:id', auth, removeOffer);

export default router;
