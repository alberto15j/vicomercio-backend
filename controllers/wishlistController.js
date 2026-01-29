import User from '../models/User.js';

export const addToWishlist = async (req, res) => {
  const { productId } = req.body;
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { wishlist: productId } });
  res.json({ ok: true, msg: 'Producto agregado a favoritos' });
};

export const removeFromWishlist = async (req, res) => {
  const { productId } = req.body;
  await User.findByIdAndUpdate(req.user.id, { $pull: { wishlist: productId } });
  res.json({ ok: true, msg: 'Producto removido de favoritos' });
};

export const getWishlist = async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist');
  res.json({ ok: true, wishlist: user.wishlist });
};
