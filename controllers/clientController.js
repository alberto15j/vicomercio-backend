import User from '../models/User.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

export const getClientProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  res.json({ ok: true, user });
};

export const updateClientProfile = async (req, res) => {
  const updated = await User.findByIdAndUpdate(req.user.id, req.body, { new: true }).select('-passwordHash');
  res.json({ ok: true, updated });
};

export const getClientOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ ok: true, orders });
};

export const getClientOrderById = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user.id }).populate('items.product');
  res.json({ ok: true, order });
};

export const getClientCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
  if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });
  res.json({ ok: true, cart });
};

export const addToCartClient = async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ ok: false, msg: 'Producto no existe' });
  if (qty > product.stock) return res.status(400).json({ ok: false, msg: 'Stock insuficiente', maxAvailable: product.stock });
  let cart = await Cart.findOne({ user: req.user.id });
  if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });
  const existing = cart.items.find(i => i.product.toString() === productId);
  if (existing) existing.qty += qty; else cart.items.push({ product: productId, qty, priceAtAdd: product.price, discountApplied: product.isOffer ? product.offer.discountPercent : 0 });
  await cart.save();
  res.json({ ok: true, cart });
};

export const updateCartQtyClient = async (req, res) => {
  const { qty } = req.body;
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) return res.status(404).json({ ok: false, msg: 'Carrito no encontrado' });
  const item = cart.items.find(i => i.product.toString() === productId);
  if (!item) return res.status(404).json({ ok: false, msg: 'Item no existe' });
  const product = await Product.findById(item.product);
  if (qty > product.stock) return res.status(400).json({ ok: false, msg: 'Stock insuficiente' });
  item.qty = qty;
  await cart.save();
  res.json({ ok: true, cart });
};

export const removeFromCartClient = async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user.id });
  cart.items = cart.items.filter(i => i.product.toString() !== productId);
  await cart.save();
  res.json({ ok: true, cart });
};

export const clearCartClient = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (cart) { cart.items = []; await cart.save(); }
  res.json({ ok: true, cart });
};

export const saveAddress = async (req, res) => {
  const { address } = req.body;
  const user = await User.findById(req.user.id);
  if (!user.addresses) user.addresses = [];
  user.addresses.push(address);
  await user.save();
  res.json({ ok: true, addresses: user.addresses });
};

export const getAddresses = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ ok: true, addresses: user.addresses || [] });
};
