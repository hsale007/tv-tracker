import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import * as historyController from "../controllers/historyController.js";
const router = express.Router();

router.get("/", authMiddleware, historyController.getHistory);
router.post("/:type/:tmdbId", authMiddleware, historyController.addToHistory);

export default router;
