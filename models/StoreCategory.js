// models/StoreCategory.js
import mongoose from 'mongoose';

const StoreCategorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true }
});

export default mongoose.model('StoreCategory', StoreCategorySchema);
