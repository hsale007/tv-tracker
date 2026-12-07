import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import * as historyController from "../controllers/historyController.js";
const router = express.Router();

router.get("/", authMiddleware, historyController.getHistory);
router.get(
  "/recently-watched",
  authMiddleware,
  historyController.getRecentlyWatched,
);
router.get("/next-up", authMiddleware, historyController.getNextUp);
router.get(
  "/items/:historyItemId",
  authMiddleware,
  historyController.getHistoryItem,
);
router.get(
  "/watched-episodes/:historyItemId",
  authMiddleware,
  historyController.getAllWatchedEpisodes,
);
router.get(
  "/:type/:tmdbId/status",
  authMiddleware,
  historyController.getMediaHistoryStatus,
);
router.get(
  "/show/:tmdbId/season/:seasonNumber/status",
  authMiddleware,
  historyController.getSeasonHistoryStatus,
);
router.get(
  "/show/:tmdbId/season/:seasonNo/episode/:episodeNo/status",
  authMiddleware,
  historyController.getEpisodeHistoryStatus,
);
router.get(
  "/episode-watches/:episodeId",
  authMiddleware,
  historyController.getEpisodeWatches,
);
router.get(
  "/episode-watches/season/:seasonNumber",
  authMiddleware,
  historyController.getSeasonEpisodeWatches,
);

router.post(
  "/:type/:tmdbId",
  authMiddleware,
  historyController.addMediaToHistory,
);
router.post(
  "/show/:tmdbId/season/:seasonNumber",
  authMiddleware,
  historyController.addSeasonToHistory,
);
router.post(
  "/show/:tmdbId/season/:seasonNumber/episode/:episodeNumber",
  authMiddleware,
  historyController.addEpisodeToHistory,
);
router.post(
  "/show/:tmdbId/episodes/through/season/:seasonNumber/episode/:episodeNumber",
  authMiddleware,
  historyController.addEpisodesThroughToHistory,
);

router.delete(
  "/items/:historyItemId",
  authMiddleware,
  historyController.deleteHistoryItem,
);
router.delete(
  "/:type/:tmdbId",
  authMiddleware,
  historyController.deleteMediaFromHistory,
);
router.delete(
  "/show/:tmdbId/season/:seasonNumber",
  authMiddleware,
  historyController.deleteSeasonFromHistory,
);
router.delete(
  "/show/:tmdbId/season/:seasonNumber/episode/:episodeNumber",
  authMiddleware,
  historyController.deleteEpisodeFromHistory,
);
router.delete(
  "/movie/watches/:watchItemId",
  authMiddleware,
  historyController.deleteMovieWatchItem,
);
router.delete(
  "/show/episode-watches/:watchItemId",
  authMiddleware,
  historyController.deleteEpisodeWatchItem,
);

// TODO: REMOVE OR ADD SAFEGUARDS
router.delete("/all", authMiddleware, historyController.deleteAllHistory);

export default router;
