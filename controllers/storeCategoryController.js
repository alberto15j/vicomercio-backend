import StoreCategory from "../models/StoreCategory.js";

export const listStoreCategories = async (req, res) => {
  try {
    const categories = await StoreCategory.find();
    res.json(categories);
  } catch (error) {
    console.error("Error listando categorías:", error);
    res.status(500).json({ msg: "Error al listar categorías" });
  }
};
