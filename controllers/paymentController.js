import stripe from '../config/stripe.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

/**
 * =======================================
 * CREAR PAYMENT INTENT (STRIPE)
 * =======================================
 */
export const createPaymentIntent = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ ok: false, msg: 'Orden no encontrada' });
    }

    if (order.paymentStatus !== 'pending') {
      return res.status(400).json({ ok: false, msg: 'La orden ya fue pagada' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total * 100),
      currency: 'mxn',
      automatic_payment_methods: { enabled: true },
      metadata: {
        orderId: order._id.toString(),
        sellerId: order.seller.toString()
      }
    });

    order.paymentIntentId = paymentIntent.id;
    order.paymentStatus = 'retained';
    await order.save();

    res.json({
      ok: true,
      clientSecret: paymentIntent.client_secret,
      orderId: order._id
    });

  } catch (error) {
    console.error('STRIPE ERROR:', error);
    res.status(500).json({ ok: false, msg: 'Error creando pago' });
  }
};

/**
 * =======================================
 * SIMULAR PAGO EXITOSO (SIN STRIPE REAL)
 * - Descuenta stock
 * - Marca orden pagada
 * - Vacía carrito
 * =======================================
 */
export const simulatePaymentSuccess = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId).populate('items.product');
    if (!order) {
      return res.status(404).json({ ok: false, msg: 'Orden no encontrada' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ ok: false, msg: 'Pago ya confirmado' });
    }

    // 🔥 Descontar stock
    for (const item of order.items) {
      const product = await Product.findById(item.product._id);

      if (!product) {
        return res.status(400).json({ ok: false, msg: 'Producto no existe' });
      }

      if (product.stock < item.qty) {
        return res.status(400).json({
          ok: false,
          msg: `Stock insuficiente para ${product.title}`
        });
      }

      product.stock -= item.qty;
      await product.save();
    }

    // ✅ Marcar orden como pagada
    order.paymentStatus = 'paid';
    order.status = 'paid';
    await order.save();

    // 🧹 Vaciar carrito del usuario
    await Cart.findOneAndUpdate(
      { user: order.user },
      { items: [] }
    );

    res.json({
      ok: true,
      msg: 'Pago confirmado (simulado)',
      order
    });

  } catch (error) {
    console.error('SIMULATE PAYMENT ERROR:', error);
    res.status(500).json({ ok: false, msg: 'Error simulando pago' });
  }
};
