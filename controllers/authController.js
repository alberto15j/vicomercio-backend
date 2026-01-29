// controllers/userController.js
import User from '../models/User.js';
import Product from '../models/Product.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/* =========================
   REGISTER
========================= */
export const register = async (req, res) => {
  try {
    const { name, email, password, role, storeInfo, address } = req.body;

    // ❌ Verificar si el correo ya existe
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ ok: false, msg: 'El correo ya existe' });
    }

    // 🔐 Encriptar contraseña
    const hash = await bcrypt.hash(password, 10);

    // Datos base del usuario
    const userData = {
      name,
      email,
      passwordHash: hash,
      role
    };

    // 🔹 Microempresario → storeInfo
    if (role === 'seller' && storeInfo) {
      userData.storeInfo = {
        storeName: storeInfo.storeName || '',
        sellerName: storeInfo.sellerName || name,
        phone: storeInfo.phone || '',
        description: storeInfo.description || '',
        category: storeInfo.category || null,
        image: '' // se agrega luego desde perfil
      };
    }

    // 🔹 Cliente → addresses
    if (role === 'client' && address) {
      userData.addresses = [address];
    }

    const user = await User.create(userData);

    // 🔑 Generar token JWT
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      ok: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeInfo: user.storeInfo || null,
        addresses: user.addresses || []
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, msg: 'Error en el registro' });
  }
};

/* =========================
   LOGIN
========================= */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ ok: false, msg: 'Usuario no existe' });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(400).json({ ok: false, msg: 'Contraseña incorrecta' });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      ok: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeInfo: user.storeInfo || null,
        addresses: user.addresses || []
      }
    });

  } catch (error) {
    res.status(500).json({ ok: false, error });
  }
};

/* =========================
   UPDATE PROFILE (SELLER)
========================= */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { storeName, sellerName, phone, description, category, image } = req.body;

    // 🔹 Actualizar info del seller
    const user = await User.findByIdAndUpdate(
      userId,
      {
        "storeInfo.storeName": storeName,
        "storeInfo.sellerName": sellerName,
        "storeInfo.phone": phone,
        "storeInfo.description": description,
        "storeInfo.category": category,
        ...(image && { "storeInfo.image": image })
      },
      { new: true }
    );

    if (!user) return res.status(404).json({ ok: false, msg: 'Usuario no encontrado' });

    // 🔁 MIGRAR TODOS LOS PRODUCTOS DEL MICRO
    await Product.updateMany(
      { seller: userId },
      {
        "storeInfo.storeName": storeName,
        "storeInfo.sellerName": sellerName,
        "storeInfo.phone": phone,
        "storeInfo.description": description,
        "storeInfo.category": category,
        ...(image && { "storeInfo.image": image })
      }
    );

    res.json({
      ok: true,
      storeInfo: user.storeInfo,
      msg: 'Perfil y productos actualizados correctamente'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, msg: 'Error al actualizar perfil' });
  }
};

/* =========================
   FORGOT PASSWORD
========================= */
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ ok: false, msg: 'Correo no encontrado' });

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetCode = code;
  user.resetCodeExpire = Date.now() + 5 * 60 * 1000;
  await user.save();

  res.json({ ok: true, msg: 'Código enviado (simulado)' });
};

/* =========================
   VERIFY CODE
========================= */
export const verifyCode = async (req, res) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ ok: false, msg: 'Correo no encontrado' });
  if (user.resetCode !== code) return res.status(400).json({ ok: false, msg: 'Código incorrecto' });
  if (user.resetCodeExpire < Date.now()) return res.status(400).json({ ok: false, msg: 'Código expirado' });

  res.json({ ok: true, msg: 'Código válido' });
};

/* =========================
   RESET PASSWORD
========================= */
export const resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ ok: false, msg: 'Correo no encontrado' });

  const hash = await bcrypt.hash(newPassword, 10);
  user.passwordHash = hash;
  user.resetCode = null;
  user.resetCodeExpire = null;
  await user.save();

  res.json({ ok: true, msg: 'Contraseña actualizada' });
};
