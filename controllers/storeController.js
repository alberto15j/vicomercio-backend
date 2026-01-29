import User from "../models/User.js";

export const listStores = async (req, res) => {
  try {
    const stores = await User.find({ role: "seller" })
      .select("storeInfo")
      .populate("storeInfo.category");

    res.json(stores);
  } catch (error) {
    console.error("Error listando tiendas:", error);
    res.status(500).json({ msg: "Error al listar tiendas" });
  }
};
