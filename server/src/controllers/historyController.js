import { prisma } from "../lib/prisma.js";
import getMediaItem from "../utils/getMediaItem.js";
import normalizeHistoryItems from "../utils/normalizeHistory.js";
import {
  addMovieToHistory,
  addShowToHistory,
  handleEpisode,
} from "./historyService.js";

async function getHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;

  try {
    const userHistory = await prisma.userHistory.findMany({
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
    if (!userHistory) return res.status(401).json({ message: "Unauthorized" });
    return res.status(200).json({
      message: "Successfully retrived history",
      data: {
        historyItems: normalizeHistoryItems(userHistory),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getNextUp(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const nextUpEpisodes = await prisma.userHistory.findMany({
      where: {
        userId: user.id,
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

async function addMediaToHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  console.log(type, tmdbId);
  if (!type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });
  if (type !== "show" && type !== "movie")
    return res
      .status(400)
      .json({ message: "Type must either be show or movie" });
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lists: true },
    });
    if (!user) return res.status(401).json({ message: "Unauthorized" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }

  if (type === "movie") return addMovieToHistory(res, userId, parseInt(tmdbId));

  if (type === "show") return addShowToHistory(res, userId, parseInt(tmdbId));
}

async function addEpisodeToHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  console.log(tmdbId, seasonNo, episodeNo);

  if (!tmdbId || isNaN(seasonNo) || isNaN(episodeNo))
    return res.status(400).json({ message: "Incomplete data" });

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lists: true },
    });
    if (!user) return res.status(401).json({ message: "Unauthorized" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }

  return handleEpisode(
    res,
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
    parseInt(episodeNo),
  );
}

async function deleteMediaFromHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  if (!type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const mediaItem = await getMediaItem(tmdbId, type);
    const deletedHistoryItem = await prisma.userHistory.delete({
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
    console.error(error);
    if (error.code === "P2025")
      return res
        .status(404)
        .json({ message: "Record does not exist, nothing was deleted" });
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function deleteEpisodeFromHistory(req, res) {}

async function addSeasonToHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  const user = req.user;
  console.log(user);
  res.status(200).json({ message: "TESTING" });
}

async function addEpisodesThrough(req, res) {}

export {
  getHistory,
  addMediaToHistory,
  getNextUp,
  deleteMediaFromHistory,
  addEpisodeToHistory,
  deleteEpisodeFromHistory,
  addSeasonToHistory,
  addEpisodesThrough,
};
