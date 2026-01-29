// Controlador para simular almacenamiento de tarjeta y pagos.
import User from '../models/User.js';

export const savePaymentMethodSim = async (req, res) => {
  const { brand, last4 } = req.body;
  const token = 'sim_' + Math.random().toString(36).substr(2, 9);
  const user = await User.findById(req.user.id);
  user.paymentMethods.push({ brand, last4, token });
  await user.save();
  res.json({ ok: true, token, msg: 'Método de pago simulado guardado' });
};

export const listPaymentMethodsSim = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ ok: true, paymentMethods: user.paymentMethods });
};

export const deletePaymentMethodSim = async (req, res) => {
  const { token } = req.body;
  await User.findByIdAndUpdate(req.user.id, { $pull: { paymentMethods: { token } } });
  res.json({ ok: true, msg: 'Método simulado eliminado' });
};
