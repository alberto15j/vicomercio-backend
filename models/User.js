import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, lowercase: true, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['client', 'seller'], default: 'client' },

  // 🔹 Información del negocio (solo para sellers)
  storeInfo: {
    type: {
      storeName: { type: String },
      sellerName: { type: String },
      phone: { type: String },
      description: { type: String },

      // 🔹 Categoría de la tienda (apunta a StoreCategory)
      category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },

      image: { type: String } // ruta del logo
    },
    default: null // Clientes no tendrán storeInfo
  },

  // 🔹 Direcciones de envío del cliente
  addresses: [
    {
      street: { type: String },
      city: { type: String },
      country: { type: String },
      postal: { type: String },
      reference: { type: String }
    }
  ],

  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

  paymentMethods: [
    {
      brand: { type: String },
      last4: { type: String },
      token: { type: String },
      createdAt: { type: Date, default: Date.now }
    }
  ],

  resetCode: { type: String },
  resetCodeExpire: { type: Date }

}, { timestamps: true });

export default mongoose.model('User', UserSchema);
