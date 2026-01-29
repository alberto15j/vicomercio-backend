import Category from '../models/Category.js';

export const listCategories = async (req, res) => {
  const cats = await Category.find();
  res.json(cats);
};

export const createCategory = async (req, res) => {
  const { name, slug } = req.body;
  const cat = await Category.create({ name, slug });
  res.json(cat);
};
