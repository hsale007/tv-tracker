import { AppError } from "../utils/AppError.js";
import * as historyService from "../services/historyService.js";
import { validCursorSchema } from "../schemas/cursorSchema.js";
import { prisma } from "../lib/prisma.js";
import { getFinalDateInfo } from "../services/historyHelpers.js";

const errorStatus = ({
  mediaType,
  type,
  tmdbId,
  seasonNumber,
  episodeNumber,
}) => {
  let message = "";
  switch (mediaType) {
    case "media":
      if (!type || isNaN(tmdbId))
        message = "Please provide valid type and tmdb ID";
      if (type !== "show" && type !== "movie")
        message = "Type must either be show or movie";
      break;
    case "season":
      if (isNaN(tmdbId) || isNaN(seasonNumber))
        message = "Please provide valid tmdb ID and season number";
      break;
    case "episode":
      if (isNaN(tmdbId) || isNaN(seasonNumber) || isNaN(episodeNumber))
        message = "Please provide valid tmdb ID, season and episode number";
      break;
  }
  if (message) throw new AppError(message, 400, "BAD_PARAMS");
};

// HISTORY LISTS

async function getHistory(req, res) {
  const { id: userId } = req.user;
  const body = await historyService.getHistory(userId);
  return res.status(200).json(body);
}

async function getRecentlyWatched(req, res) {
  const { id: userId } = req.user;
  const { cursor } = req.query;
  const results = validCursorSchema.safeParse(cursor);
  const body = await historyService.getRecentlyWatched(userId, results.data);
  return res.status(200).json(body);
}

async function getNextUp(req, res) {
  const { id: userId } = req.user;
  const { cursor } = req.query;
  const results = validCursorSchema.safeParse(cursor);
  const body = await historyService.getNextUp(userId, results.data);
  return res.status(200).json(body);
}

async function getHistoryItem(req, res) {
  const { id: userId } = req.user;
  const { historyItemId } = req.params;
  if (!historyItemId)
    throw new AppError("Please provide valid item ID", 404, "BAD_PARAMS");
  const body = await historyService.getHistoryItem(userId, historyItemId);
  return res.status(200).json(body);
}

async function getAllWatchedEpisodes(req, res) {
  const { id: userId } = req.user;
  const { historyItemId } = req.params;
  const body = await historyService.getAllWatchedEpisodes(
    userId,
    historyItemId,
  );
  return res.status(200).json(body);
}

async function getEpisodeWatches(req, res) {
  const { id: userId } = req.user;
  const { episodeId } = req.params;
  const body = await historyService.getEpisodeWatches(
    userId,
    parseInt(episodeId),
  );
  return res.status(200).json(body);
}

async function getSeasonEpisodeWatches(req, res) {
  const { id: userId } = req.user;
  const { seasonNumber } = req.params;
  const body = await historyService.getSeasonEpisodeWatches(
    userId,
    parseInt(seasonNumber),
  );
  return res.status(200).json(body);
}

// History Status

async function getMediaHistoryStatus(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  errorStatus({ mediaType: "media", type, tmdbId });
  const body = await historyService.getMediaStatus(
    userId,
    type,
    parseInt(tmdbId),
  );
  return res.status(200).json(body);
}

async function getSeasonHistoryStatus(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo } = req.params;
  errorStatus({ mediaType: "season", tmdbId, seasonNo });
  const body = await historyService.getSeasonStatus(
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
  const body = await historyService.getEpisodeStatus(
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

  const dateInfo = getFinalDateInfo(req.body);
  console.log(dateInfo);
  let body;
  if (type === "movie")
    body = await historyService.addMovieToHistory(
      userId,
      parseInt(tmdbId),
      dateInfo,
    );

  if (type === "show")
    body = await historyService.addShowToHistory(
      userId,
      parseInt(tmdbId),
      dateInfo,
    );

  return res.status(201).json(body);
}

async function addEpisodeToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNumber, episodeNumber } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNumber, episodeNumber });
  const dateInfo = getFinalDateInfo(req.body);

  const body = await historyService.addEpisodeToHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNumber),
    parseInt(episodeNumber),
    dateInfo,
  );

  return res.status(201).json(body);
}

async function addSeasonToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNumber } = req.params;
  console.log(tmdbId, seasonNumber);
  errorStatus({ mediaType: "season", tmdbId, seasonNumber });
  const dateInfo = getFinalDateInfo(req.body);
  const body = await historyService.addSeasonToHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNumber),
    dateInfo,
  );
  return res.status(201).json(body);
}

async function addEpisodesThroughToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNumber, episodeNumber } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNumber, episodeNumber });
  const watchedAt = getFinalDateInfo(req.body);

  const body = await historyService.addEpisodesThroughToHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNumber),
    parseInt(episodeNumber),
    watchedAt,
  );

  return res.status(201).json(body);
}

// Delete From History
async function deleteMediaFromHistory(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  errorStatus({ mediaType: "media", type, tmdbId });
  console.log(type, tmdbId);
  const body = await historyService.deleteMediaFromHistory(
    userId,
    parseInt(tmdbId),
    type,
  );
  return res.status(200).json(body);
}

async function deleteEpisodeFromHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNumber, episodeNumber } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNumber, episodeNumber });
  const body = await historyService.deleteEpisodeFromHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNumber),
    parseInt(episodeNumber),
  );

  return res.status(200).json(body);
}

async function deleteSeasonFromHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNumber } = req.params;
  errorStatus({ mediaType: "season", tmdbId, seasonNumber });
  const body = await historyService.deleteEpisodeFromHistory(
    userId,
    parseInt(tmdbId),
    parseInt(seasonNumber),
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

async function deleteAllHistory(req, res) {
  const { id: userId } = req.user;

  const { count: deletedHistoryCount } = await prisma.historyItem.deleteMany({
    where: { userId },
  });

  return res.status(200).json({
    message: "Your entire history was deleted",
    data: { deletedHistoryCount },
  });
}

export {
  getHistory,
  getRecentlyWatched,
  getNextUp,
  getHistoryItem,
  getMediaHistoryStatus,
  getSeasonHistoryStatus,
  getEpisodeHistoryStatus,
  getAllWatchedEpisodes,
  getEpisodeWatches,
  getSeasonEpisodeWatches,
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
  deleteAllHistory,
};
