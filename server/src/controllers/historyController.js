import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import normalizeHistoryItems from "../utils/normalizeHistory.js";
import * as historyService from "../services/historyService.js";

const errorStatus = ({ mediaType, type, tmdbId, seasonNo, episodeNo }) => {
  let message = "";
  switch (mediaType) {
    case "media":
      if (!type || isNaN(tmdbId))
        message = "Please provide valid type and tmdb ID";
      if (type !== "show" && type !== "movie")
        message = "Type must either be show or movie";
      break;
    case "season":
      if (isNaN(tmdbId) || isNaN(seasonNo))
        message = "Please provide valid tmdb ID and season number";
      break;
    case "episode":
      if (isNaN(tmdbId) || isNaN(seasonNo) || isNaN(episodeNo))
        message = "Please provide valid tmdb ID, season and episode number";
      break;
  }
  if (message) throw new AppError(message, 400, "BAD_PARAMS");
};

// HISTORY LISTS

async function getHistory(req, res) {
  const { id: userId } = req.user;

  try {
    const historyItems = await prisma.historyItem.findMany({
      where: { userId },
      include: {
        media: true,
        watchItems: true,
        episodeHistory: true,
        showProgress: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
    if (!historyItems) return res.status(401).json({ message: "Unauthorized" });
    return res.status(200).json({
      message: "Successfully retrived history",
      data: {
        historyItems,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getNextUp(req, res) {
  const { id: userId } = req.user;
  try {
    const nextUpEpisodes = await prisma.historyItem.findMany({
      where: {
        userId,
        nextEpisodeId: { not: null },
        nextEpisodeTitle: { not: null },
        nextEpisodeSeasonNumber: { not: null },
        nextEpisodeNumber: { not: null },
      },
      include: {
        media: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return res.status(200).json({
      message: "Successfully retrived next up items",
      data: { title: "Next Up", data: nextUpEpisodes },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// History Status

async function getMediaHistoryStatus(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  errorStatus({ mediaType: "media", type, tmdbId });
  const body = await getMediaStatus(userId, type, parseInt(tmdbId));
  return res.status(200).json(body);
}

async function getSeasonHistoryStatus(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo } = req.params;
  errorStatus({ mediaType: "season", tmdbId, seasonNo });
  const body = await getSeasonStatus(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
  );
  return res.status(200).json(body);
}

async function getEpisodeHistoryStatus(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNo, episodeNo });
  const body = await getEpisodeStatus(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
    parseInt(episodeNo),
  );

  return res.status(200).json(body);
}

// Add to History

async function addMediaToHistory(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  errorStatus({ mediaType: "media", type, tmdbId });

  let body;
  if (type === "movie")
    body = await historyService.addMovieToHistory(userId, parseInt(tmdbId));

  if (type === "show")
    body = await historyService.addShowToHistory(userId, parseInt(tmdbId));

  return res.status(201).json(body);
}

async function addEpisodeToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  console.log(tmdbId, seasonNo, episodeNo);
  errorStatus({ mediaType: "episode", tmdbId, seasonNo, episodeNo });
  const body = await historyService.addEpisodeToHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
    parseInt(episodeNo),
  );

  return res.status(201).json(body);
}

async function addSeasonToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo } = req.params;
  errorStatus({ mediaType: "season", tmdbId, seasonNo });
  const body = await historyService.addSeasonToHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
  );
  return res.status(201).json(body);
}

async function addEpisodesThroughToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNo, episodeNo });

  const body = await historyService.addEpisodesThroughToHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
    parseInt(episodeNo),
  );

  return res.status(201).json(body);
}

// Delete From History
async function deleteMediaFromHistory(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  errorStatus({ mediaType: "media", type, tmdbId });
  const body = await historyService.deleteMediaFromHistory(
    userId,
    parseInt(tmdbId),
    type,
  );
  return res.status(200).json(body);
}

async function deleteEpisodeFromHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNo, episodeNo });
  const body = await historyService.deleteEpisodeFromHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
    parseInt(episodeNo),
  );

  return res.status(200).json(body);
}

async function deleteSeasonFromHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo } = req.params;
  errorStatus({ mediaType: "season", tmdbId, seasonNo });
  const body = await historyService.deleteEpisodeFromHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
  );

  return res.status(200).json(body);
}

async function deleteHistoryItem(req, res) {
  const { id: userId } = req.user;
  const { historyItemId } = req.params;
  if (!historyItemId)
    throw new AppError("Please provide valid item ID", 404, "BAD_PARAMS");
  const body = await historyService.deleteHistoryItem(userId, historyItemId);
  return res.status(200).json(body);
}

async function deleteMovieWatchItem(req, res) {
  const { id: userId } = req.user;
  const { watchItemId } = req.params;
  if (isNaN(watchItemId))
    throw new AppError("Please provide valid item ID", 404, "BAD_PARAMS");
  const body = await historyService.deleteMovieWatchItem(
    userId,
    parseInt(watchItemId),
  );
  return res.status(200).json(body);
}

async function deleteEpisodeWatchItem(req, res) {
  const { id: userId } = req.user;
  const { watchItemId } = req.params;
  if (isNaN(watchItemId))
    throw new AppError("Please provide valid item ID", 404, "BAD_PARAMS");
  const body = await historyService.deleteEpisodeWatchItem(
    userId,
    parseInt(watchItemId),
  );
  return res.status(200).json(body);
}

export {
  getHistory,
  getNextUp,
  getMediaHistoryStatus,
  getSeasonHistoryStatus,
  getEpisodeHistoryStatus,
  addMediaToHistory,
  addSeasonToHistory,
  addEpisodeToHistory,
  addEpisodesThroughToHistory,
  deleteMediaFromHistory,
  deleteSeasonFromHistory,
  deleteEpisodeFromHistory,
  deleteHistoryItem,
  deleteMovieWatchItem,
  deleteEpisodeWatchItem,
};
