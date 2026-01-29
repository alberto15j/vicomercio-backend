import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  title: String,
  slug: String,
  description: String,

  // 🔍 TEXTO NORMALIZADO PARA BUSCADOR (SIN ACENTOS)
  searchText: {
    type: String,
    index: true
  },

  price: Number,
  priceBefore: Number,
  stock: Number,
  images: [String],

  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  storeInfo: {
    storeName: String,
    sellerName: String,
    phone: String,
    description: String
  },

  isOffer: { type: Boolean, default: false },
  offer: {
    discountPercent: Number,
    startsAt: Date,
    endsAt: Date
  },

  isActive: { type: Boolean, default: true }

}, { timestamps: true });

/* ==========================================
   🔄 NORMALIZAR TEXTO (ACENTOS → NO ACENTOS)
========================================== */
ProductSchema.pre('save', function (next) {
  if (this.title) {
    this.searchText = this.title
      .normalize('NFD')                 // separa acentos
      .replace(/[\u0300-\u036f]/g, '')  // elimina acentos
      .toLowerCase();
  }
  next();
});

export default mongoose.model('Product', ProductSchema);
