import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  //  CLIENTE
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  //  MICROEMPRESARIO
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  //  PRODUCTOS
  items: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      qty: { type: Number, required: true },
      price: { type: Number, required: true },
      discount: { type: Number, default: 0 }
    }
  ],

  // 💲 TOTALES
  subtotal: Number,
  shipping: Number,
  tax: Number,
  total: Number,

  // 💸 COMISIÓN
  commissionPercent: { type: Number, default: 5 },
  commissionAmount: { type: Number, default: 0 },
  sellerAmount: { type: Number, default: 0 },

  // 📦 ESTADO LOGÍSTICO
  status: {
    type: String,
    enum: ['pending', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },

  // 💳 ESTADO DEL PAGO
  paymentStatus: {
    type: String,
    enum: ['pending', 'retained', 'paid', 'released'],
    default: 'pending'
  },

  paymentMethod: String,
  shippingAddress: Object,

  // 💳 STRIPE
  paymentIntentId: String

}, { timestamps: true });

export default mongoose.model('Order', OrderSchema);
