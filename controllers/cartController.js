import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

/* ===============================
   Helper: popular productos
================================ */
const populateCart = async (cart) => {
  await cart.populate('items.product');
  return cart;
};

/* ===============================
   GET /api/cart
================================ */
export const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    cart = await Cart.create({ user: req.user.id, items: [] });
  }

  await populateCart(cart);
  res.json({ ok: true, cart });
};

/* ===============================
   POST /api/cart
================================ */
export const addToCart = async (req, res) => {
  const { productId, qty = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product)
    return res.status(404).json({ ok: false, msg: 'Producto no existe' });

  if (qty > product.stock)
    return res.status(400).json({ ok: false, msg: 'Stock insuficiente' });

  let cart = await Cart.findOne({ user: req.user.id });
  if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });

  const existing = cart.items.find(
    i => i.product.toString() === productId
  );

  if (existing) {
    const newQty = existing.qty + qty;
    if (newQty > product.stock)
      return res.status(400).json({ ok: false, msg: 'Stock insuficiente' });

    existing.qty = newQty;
  } else {
    cart.items.push({
      product: productId,
      qty,
      priceAtAdd: product.price,
      discountApplied: product.isOffer
        ? product.offer?.discountPercent || 0
        : 0
    });
  }

  await cart.save();
  await populateCart(cart);

  res.json({ ok: true, cart });
};

/* ===============================
   PUT /api/cart/:productId
================================ */
export const updateCartQty = async (req, res) => {
  const { productId } = req.params;
  const { qty } = req.body;

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart)
    return res.status(404).json({ ok: false, msg: 'Carrito no encontrado' });

  const item = cart.items.find(
    i => i.product.toString() === productId
  );

  if (!item)
    return res.status(404).json({ ok: false, msg: 'Item no existe' });

  const product = await Product.findById(item.product);
  if (qty > product.stock)
    return res.status(400).json({ ok: false, msg: 'Stock insuficiente' });

  item.qty = qty;
  await cart.save();
  await populateCart(cart);

  res.json({ ok: true, cart });
};

/* ===============================
   DELETE /api/cart/:productId
================================ */
export const removeFromCart = async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });
  cart.items = cart.items.filter(
    i => i.product.toString() !== productId
  );

  await cart.save();
  await populateCart(cart);

  res.json({ ok: true, cart });
};

/* ===============================
   DELETE /api/cart
================================ */
export const clearCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  res.json({ ok: true, cart });
};
