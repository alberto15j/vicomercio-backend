import Review from '../models/Review.js';

export const createReview = async (req, res) => {
  const { productId, rating, comment } = req.body;
  await Review.create({ product: productId, user: req.user.id, rating, comment });
  res.json({ ok: true, msg: 'Reseña creada' });
};

export const getProductReviews = async (req, res) => {
  const { id } = req.params;
  const reviews = await Review.find({ product: id }).populate('user', 'name');
  res.json({ ok: true, reviews });
};
