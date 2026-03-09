import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import * as watchlistController from "../controllers/watchlistController.js";
const router = express.Router();

router.get("/list", authMiddleware, watchlistController.getWatchlist);
router.post(
  "/add/:type/:id",
  authMiddleware,
  watchlistController.addToWatchlist,
);
router.post(
  "/remove/:id",
  authMiddleware,
  watchlistController.removeFromWatchlist,
);

export default router;
