import express from "express";
import { listStoreCategories } from "../controllers/storeCategoryController.js";

const router = express.Router();

router.get("/", listStoreCategories);

export default router;
