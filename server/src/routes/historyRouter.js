import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import * as historyController from "../controllers/historyController.js";
const router = express.Router();

router.get("/", authMiddleware, historyController.getHistory);
router.get("/next-up", authMiddleware, historyController.getNextUp);
router.post(
  "/:type/:tmdbId",
  authMiddleware,
  historyController.addMediaToHistory,
);
router.post(
  "/:type/show/:tmdbId/season/:seasonNo/episode/:epiosdeNo",
  authMiddleware,
  historyController.addEpisodeToHistory,
);
router.delete(
  "/:type/:tmdbId",
  authMiddleware,
  historyController.deleteFromHistory,
);

export default router;
