import cron from "node-cron";
import Product from "../models/Product.js";

const cronOffers = () => {
  // Esto revisa cada día a medianoche
  cron.schedule("0 0 * * *", async () => {
    try {
      const now = new Date();

      // Encuentra productos con oferta que ya expiró
      const expiredOffers = await Product.find({
        isOffer: true,
        "offer.endsAt": { $lte: now }
      });

      for (const product of expiredOffers) {
        product.isOffer = false;
        product.offer = null;

        if (product.priceBefore) {
          product.price = product.priceBefore;
          product.priceBefore = null;
        }

        await product.save();
        console.log(`Oferta eliminada automáticamente: ${product.title}`);
      }
    } catch (error) {
      console.error("Error al eliminar ofertas expiradas:", error);
    }
  });
};

export default cronOffers;
