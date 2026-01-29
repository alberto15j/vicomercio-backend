import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order"
  },

  stripePaymentIntentId: String,

  totalAmount: Number,
  commissionAmount: Number,
  sellerAmount: Number,

  status: {
    type: String,
    enum: ["retenido", "liberado"],
    default: "retenido"
  }

}, { timestamps: true });

export default mongoose.model("Payment", paymentSchema);
