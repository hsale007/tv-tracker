import { prisma } from "../lib/prisma.js";
import getMediaItem from "../utils/getMediaItem.js";
import normalizeHistoryItems from "../utils/normalizeHistory.js";
import { addMovie, addShow, addEpisode, addSeason } from "./historyService.js";

async function getHistory(req, res) {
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
  const { id: userId } = req.user;
  try {
    const nextUpEpisodes = await prisma.userHistory.findMany({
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

async function addMediaToHistory(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  if (!type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });
  if (type !== "show" && type !== "movie")
    return res
      .status(400)
      .json({ message: "Type must either be show or movie" });

  if (type === "movie") return addMovie(res, userId, parseInt(tmdbId));

  if (type === "show") return addShow(res, userId, parseInt(tmdbId));
}

async function addEpisodeToHistory(req, res) {
  const { id: userId } = req.user;
  const { tmdbId, seasonNo, episodeNo } = req.params;
  console.log(tmdbId, seasonNo, episodeNo);

  if (!tmdbId || isNaN(seasonNo) || isNaN(episodeNo))
    return res.status(400).json({ message: "Incomplete data" });

  return addEpisode(
    res,
    userId,
    parseInt(tmdbId),
    parseInt(seasonNo),
    parseInt(episodeNo),
  );
}

async function deleteMediaFromHistory(req, res) {
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  if (!type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });

  try {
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
  const { id: userId } = req.user;
  const { tmdbId, seasonNo } = req.params;
  if (!tmdbId || isNaN(seasonNo))
    return res
      .status(400)
      .json({ message: "Please provide tmdb ID and season number" });
  return addSeason(res, userId, tmdbId, seasonNo);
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
