import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

/* =========================
   PRODUCTOS DEL VENDEDOR
========================= */
export const getSellerProducts = async (req, res) => {
  if (req.user.role !== 'seller') {
    return res.status(403).json({ ok: false, msg: 'No autorizado' });
  }

  const products = await Product
    .find({ seller: req.user.id })
    .populate('category');

  res.json({ ok: true, products });
};

/* =========================
   CREAR PRODUCTO
========================= */
export const createSellerProduct = async (req, res) => {
  if (req.user.role !== 'seller') {
    return res.status(403).json({ ok: false, msg: 'No autorizado' });
  }

  const images = req.files ? req.files.map(f => f.path) : [];
  const body = req.body;

  const product = await Product.create({
    title: body.title,
    slug: (body.title || '')
      .toLowerCase()
      .replace(/\s+/g, '-'),
    description: body.description,
    price: Number(body.price),
    stock: Number(body.stock) || 0,
    images,
    category: body.category || null,
    seller: req.user.id
  });

  res.json({ ok: true, product });
};

/* =========================
   PEDIDOS DEL VENDEDOR
========================= */
export const getSellerOrders = async (req, res) => {
  if (req.user.role !== 'seller') {
    return res.status(403).json({ ok: false, msg: 'No autorizado' });
  }

  const orders = await Order
    .find({ 'items.product': { $exists: true } })
    .populate('items.product');

  const filtered = orders.filter(order =>
    order.items.some(
      i =>
        i.product &&
        i.product.seller &&
        i.product.seller.toString() === req.user.id
    )
  );

  res.json({ ok: true, orders: filtered });
};

/* =========================
   ACTUALIZAR PERFIL DEL NEGOCIO
   (ESTO ES LO QUE PEDÍAS)
========================= */
export const updateSellerStore = async (req, res) => {
  if (req.user.role !== 'seller') {
    return res.status(403).json({ ok: false, msg: 'No autorizado' });
  }

  const {
    storeName,
    sellerName,
    phone,
    description,
    category
  } = req.body;

  // 📷 imagen (si viene archivo)
  let image = undefined;
  if (req.file) {
    image = req.file.path;
  }

  const updateData = {
    'storeInfo.storeName': storeName,
    'storeInfo.sellerName': sellerName,
    'storeInfo.phone': phone,
    'storeInfo.description': description,
    'storeInfo.category': category
  };

  if (image) {
    updateData['storeInfo.image'] = image;
  }

  const updated = await User.findByIdAndUpdate(
    req.user.id,
    { $set: updateData },
    { new: true }
  ).select('-passwordHash');

  res.json({
    ok: true,
    storeInfo: updated.storeInfo
  });
};
