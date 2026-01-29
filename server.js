import dotenv from "dotenv";
dotenv.config(); // 👈 PRIMERO, SIN EXCEPCIONES

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import cronOffers from "./cron/cronOffers.js"; 

const app = express();
app.use(cors());
app.use(express.json());

connectDB().then(() => {
  cronOffers();
});

app.use('/uploads', express.static('uploads'));

// Rutas
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import storeCategoryRoutes from "./routes/storeCategoryRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import offerRoutes from "./routes/offerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import sellerRoutes from "./routes/sellerRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import storeRoutes from "./routes/storeRoutes.js";

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/store-categories", storeCategoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/client", clientRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/stores", storeRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Servidor corriendo en puerto ${PORT}`)
);
