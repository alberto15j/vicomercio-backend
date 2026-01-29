import Product from '../models/Product.js';
import Category from '../models/Category.js';

const normalizeText = (text = '') =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const searchProducts = async (req, res) => {
  try {
    const {
      q,
      category,
      includeOffers,
      page = 1,
      limit = 20
    } = req.query;

    const filters = { isActive: true };

    // 🔍 BUSCADOR SIN ACENTOS
    if (q) {
      const qNormalized = normalizeText(q);
      filters.searchText = { $regex: qNormalized, $options: 'i' };
    }

    // 📂 CATEGORÍA
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filters.category = cat._id;
    }

    // 🔥 OFERTAS
    if (includeOffers === 'true') {
      filters.isOffer = true;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(filters)
      .populate('category seller')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(filters);

    res.json({
      ok: true,
      total,
      page: Number(page),
      limit: Number(limit),
      products
    });

  } catch (error) {
    console.error('SEARCH ERROR:', error);
    res.status(500).json({ ok: false, error });
  }
};
