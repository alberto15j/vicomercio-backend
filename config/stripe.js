import dotenv from "dotenv";
import Stripe from "stripe";

dotenv.config(); // 👈 recuerda: aquí también

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("❌ STRIPE_SECRET_KEY no está definida en el .env");
}

console.log("✅ STRIPE KEY cargada:", process.env.STRIPE_SECRET_KEY);

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default stripe;
