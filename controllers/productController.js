import Product from '../models/Product.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

export const createProduct = async (req, res) => {
  try {
    const images = req.files ? req.files.map(f => f.path) : [];
    const body = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ ok: false, msg: "Usuario no encontrado" });
    }

    // 🔹 Creación del producto sin depender de storeName
    const product = await Product.create({
      title: body.title,
      slug: (body.title || '').toLowerCase().replace(/\s+/g, '-'),
      description: body.description,
      price: Number(body.price),
      priceBefore: body.priceBefore ? Number(body.priceBefore) : undefined,
      stock: Number(body.stock) || 0,
      images,
      category: body.category || null,
      seller: req.user.id,
      isOffer: body.isOffer === 'true' || body.isOffer === true,
      storeInfo: {
        sellerName: user.name || "",
        phone: user.phone || "",
        description: user.storeDescription || ""
      }
    });

    res.json({ ok: true, product });
  } catch (error) {
    console.error("ERROR EN createProduct:", error);
    res.status(500).json({ ok: false, error });
  }
};

export const getProducts = async (req, res) => {
  const docs = await Product.find({ isActive: true })
    .populate('category')
    .populate({
      path: 'seller',
      populate: {
        path: 'storeInfo.category',
        model: 'StoreCategory'
      }
    });

  res.json(docs);
};

export const getProductById = async (req, res) => {
  const p = await Product.findById(req.params.id)
    .populate('category seller');

  if (!p) return res.status(404).json({ ok: false, msg: 'No encontrado' });

  const now = Date.now();
  const product = p.toObject();

  if (p.isOffer && p.offer && p.offer.endsAt && new Date(p.offer.endsAt) > now && new Date(p.offer.startsAt) <= now) {
    product.offerActive = true;
    product.offerRemainingMs = new Date(p.offer.endsAt) - now;
    product.offerPrice = p.price * (1 - (p.offer.discountPercent || 0) / 100);
  } else {
    product.offerActive = false;
  }

  res.json(product);
};

export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);

  if (!product) return res.status(404).json({ ok: false, msg: 'Producto no existe' });

  // ✅ Autorización solo por seller._id
  if (product.seller.toString() !== req.user.id)
    return res.status(403).json({ ok: false, msg: 'No autorizado' });

  if (req.files && req.files.length > 0) {
    product.images = req.files.map(f => f.path);
  }

  Object.assign(product, req.body);
  await product.save();

  if (product.isOffer) {
    const users = await User.find({}, '_id');
    const notifications = users.map(u => ({
      user: u._id,
      product: product._id,
      message: `El producto ${product.title} está en oferta`
    }));
    await Notification.insertMany(notifications);
  }

  res.json({ ok: true, product });
};

export const deleteProduct = async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);

  if (!product) return res.status(404).json({ ok: false, msg: 'Producto no existe' });

  // ✅ Solo validamos por seller._id
  if (product.seller.toString() !== req.user.id)
    return res.status(403).json({ ok: false, msg: 'No autorizado' });

  product.isActive = false;
  await product.save();

  res.json({ ok: true, msg: `Producto ${product.title} ocultado correctamente` });
};
