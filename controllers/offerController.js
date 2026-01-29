import Product from '../models/Product.js';

export const setOffer = async (req, res) => {
  const { id } = req.params;
  const { discountPercent, startsAt, endsAt } = req.body;

  const product = await Product.findById(id);
  if (!product) return res.status(404).json({ ok: false, msg: 'No existe' });

  product.isOffer = true;
  product.offer = {
    discountPercent: Number(discountPercent),
    startsAt: new Date(startsAt),
    endsAt: new Date(endsAt)
  };

  product.priceBefore = product.price;

  await product.save();

  res.json({ ok: true, product });
};

export const listOffers = async (req, res) => {
  const now = Date.now();

  const prods = await Product.find({
    isOffer: true,
    "offer.endsAt": { $gt: now }
  }).populate("category seller");

  const finalData = prods.map((p) => {
    const starts = new Date(p.offer.startsAt);
    const ends = new Date(p.offer.endsAt);

    const diffMs = ends - now;
    const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    return {
      ...p._doc,
      offer: {
        ...p.offer._doc,
        daysLeft,
        startsFormatted: starts.toLocaleDateString("es-MX"),
        endsFormatted: ends.toLocaleDateString("es-MX")
      }
    };
  });

  res.json(finalData);
};

// ===============================
// 🚀 NUEVA FUNCIÓN PARA QUITAR OFERTA
// ===============================
export const removeOffer = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ ok: false, msg: "Producto no encontrado" });
    }

    product.isOffer = false;
    product.offer = null;

    if (product.priceBefore) {
      product.price = product.priceBefore;
      product.priceBefore = null;
    }

    await product.save();

    res.json({ ok: true, msg: "Oferta eliminada correctamente", product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, msg: "Error al eliminar oferta" });
  }
};
