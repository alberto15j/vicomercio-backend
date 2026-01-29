import mongoose from 'mongoose';

const CartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      qty: Number,
      priceAtAdd: Number,
      discountApplied: Number
    }
  ]
}, { timestamps: true });

export default mongoose.model('Cart', CartSchema);
