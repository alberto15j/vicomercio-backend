import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';


export const checkout = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ ok: false, msg: 'Carrito vacío' });
    }

    const ordersBySeller = {};

    for (const it of cart.items) {
      const product = it.product;

      if (!product) {
        return res.status(400).json({ ok: false, msg: 'Producto no encontrado' });
      }

      if (product.stock < it.qty) {
        return res.status(400).json({
          ok: false,
          msg: `Stock insuficiente para ${product.title}`
        });
      }

      const sellerId = product.seller.toString();

      if (!ordersBySeller[sellerId]) {
        ordersBySeller[sellerId] = {
          items: [],
          subtotal: 0
        };
      }

      ordersBySeller[sellerId].items.push({
        product: product._id,
        qty: it.qty,
        price: product.price,
        discount: 0
      });

      ordersBySeller[sellerId].subtotal += product.price * it.qty;
    }

    const createdOrders = [];

    for (const sellerId in ordersBySeller) {
      const data = ordersBySeller[sellerId];

      const shipping = 50;
      const total = data.subtotal + shipping;

      const commissionPercent = 5;
      const commissionAmount = total * (commissionPercent / 100);
      const sellerAmount = total - commissionAmount;

      const order = await Order.create({
        user: req.user.id,
        seller: sellerId,
        items: data.items,
        subtotal: data.subtotal,
        shipping,
        tax: 0,
        total,
        commissionPercent,
        commissionAmount,
        sellerAmount,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod,
        shippingAddress
      });

      createdOrders.push(order);
    }

    res.json({
      ok: true,
      msg: 'Órdenes creadas correctamente',
      orders: createdOrders
    });

  } catch (error) {
    console.error('CHECKOUT ERROR:', error);
    res.status(500).json({ ok: false, msg: 'Error en checkout' });
  }
};


export const confirmPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId)
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ ok: false, msg: 'Orden no encontrada' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ ok: false, msg: 'Pago ya confirmado' });
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product._id);

      if (!product || product.stock < item.qty) {
        return res.status(400).json({
          ok: false,
          msg: `Stock insuficiente para ${item.product.title}`
        });
      }

      product.stock -= item.qty;
      await product.save();
    }

    order.paymentStatus = 'paid';
    order.status = 'pending'; 
    await order.save();

    await Cart.findOneAndUpdate(
      { user: order.user },
      { items: [] }
    );

    res.json({
      ok: true,
      msg: 'Pago confirmado correctamente',
      order
    });

  } catch (error) {
    console.error('CONFIRM PAYMENT ERROR:', error);
    res.status(500).json({ ok: false, msg: 'Error confirmando pago' });
  }
};


export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('items.product seller');

    res.json({ ok: true, orders });
  } catch (error) {
    res.status(500).json({ ok: false, msg: 'Error obteniendo órdenes' });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('items.product seller');

    if (!order) {
      return res.status(404).json({ ok: false, msg: 'Orden no encontrada' });
    }

    res.json({ ok: true, order });
  } catch (error) {
    res.status(500).json({ ok: false, msg: 'Error obteniendo orden' });
  }
};


export const getOrdersBySeller = async (req, res) => {
  try {
    const orders = await Order.find({ seller: req.user.id })
      .sort({ createdAt: -1 })
      .populate('items.product')
      .populate('user', 'name email');

    res.json({ ok: true, orders });
  } catch (error) {
    console.error('SELLER ORDERS ERROR:', error);
    res.status(500).json({ ok: false, msg: 'Error pedidos micro' });
  }
};


export const prepareOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      seller: req.user.id
    });

    if (!order) {
      return res.status(404).json({ ok: false, msg: 'Pedido no encontrado' });
    }

    if (order.paymentStatus !== 'paid') {
      return res.status(400).json({ ok: false, msg: 'Pedido no pagado' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ ok: false, msg: 'Pedido no preparable' });
    }

    order.status = 'shipped';
    await order.save();

    res.json({
      ok: true,
      msg: 'Pedido preparado correctamente',
      order
    });

  } catch (error) {
    console.error('PREPARE ORDER ERROR:', error);
    res.status(500).json({ ok: false, msg: 'Error preparando pedido' });
  }
};
