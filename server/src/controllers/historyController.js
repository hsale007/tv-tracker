import { nextTick } from "node:process";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import getOrCreateMediaItem from "../utils/getOrCreateMediaItem.js";
import normalizeHistoryItems from "../utils/normalizeHistory.js";
import {
  addMovie,
  addShow,
  addEpisode,
  addSeason,
  addEpisodesThrough,
  getMediaStatus,
  getSeasonStatus,
  getEpisodeStatus,
} from "./historyService.js";

const errorStatus = ({ mediaType, type, tmdbId, seasonNo, episodeNo }) => {
  const message = "";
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
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
    if (!historyItems) return res.status(401).json({ message: "Unauthorized" });
    return res.status(200).json({
      message: "Successfully retrived history",
      data: {
        historyItems: normalizeHistoryItems(historyItems),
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
  if (type === "movie") body = await addMovie(userId, parseInt(tmdbId));

  if (type === "show") body = await addShow(userId, parseInt(tmdbId));

  return res.status(201).json(body);
}

async function addEpisodeToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  console.log(tmdbId, seasonNo, episodeNo);
  errorStatus({ mediaType: "episode", tmdbId, seasonNo, episodeNo });
  const body = await addEpisode(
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
  const body = await addSeason(userId, parseInt(tmdbId), parseInt(seasonNo));
  return res.status(201).json(body);
}

async function addEpisodesThroughToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  errorStatus({ mediaType: "episode", tmdbId, seasonNo, episodeNo });

  const body = await addEpisodesThrough(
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
  if (!type || isNaN(tmdbId))
    throw new AppError(
      "Please provide valid type and tmdb ID",
      400,
      "BAD_PARAMS",
    );

  try {
    const mediaItem = await getOrCreateMediaItem(tmdbId, type);
    const deletedHistoryItem = await prisma.historyItem.delete({
      where: {
        userId_mediaId: { userId, mediaId: mediaItem.id },
      },
      select: {
        media: true,
      },
    });

    console.log(deletedHistoryItem);

    res.status(200).json({
      message: "Successfully removed item from history",
      data: { item: deletedHistoryItem },
    });
  } catch (error) {
    if (error.code === "P2025") {
      console.error(error);
      return res
        .status(404)
        .json({ message: "Record does not exist, nothing was deleted" });
    }
    return nextTick(error);
  }
}

async function deleteEpisodeFromHistory(req, res) {}

export {
  getHistory,
  addMediaToHistory,
  getNextUp,
  deleteMediaFromHistory,
  addEpisodeToHistory,
  deleteEpisodeFromHistory,
  addSeasonToHistory,
  addEpisodesThroughToHistory,
  getMediaHistoryStatus,
  getSeasonHistoryStatus,
  getEpisodeHistoryStatus,
};
