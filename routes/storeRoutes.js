import express from "express";
import { listStores } from "../controllers/storeController.js";

const router = express.Router();

router.get("/", listStores);

export default router;
