import { prisma } from "../lib/prisma.js";
import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "../services/tmdbService.js";
import getMediaItem from "../utils/getMediaItem.js";
import normalizeHistoryItems from "../utils/normalizeHistory.js";

async function getHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;

  try {
    const userHistory = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        history: {
          include: {
            media: true,
            watchItems: true,
            episodeHistory: true,
          },
        },
      },
    });
    if (!userHistory) return res.status(401).json({ message: "Unauthorized" });
    return res.status(200).json({
      message: "Successfully retrived history",
      data: {
        historyItems: normalizeHistoryItems(userHistory.history),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function addToHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { type, tmdbId } = req.params;
  const { episodeNumber, seasonNumber } = req.body || {};
  if (
    !type ||
    !tmdbId ||
    (type === "episode" && (!episodeNumber || !seasonNumber))
  )
    return res.status(400).json({ message: "Incomplete data" });

  if (type === "movie") return handleMovie(res, id, "movie", tmdbId);

  let showData;
  if (type === "show" || type === "episode")
    showData = await getMediaItemFromTmdb(tmdbId, "show");

  if (type === "show") return handleShow(res, id, "show", tmdbId, showData);

  if (type === "episode")
    return handleEpisode(
      res,
      id,
      "episode",
      tmdbId,
      seasonNumber,
      episodeNumber,
      showData,
    );
}

const handleAddToHistory = async (userId, mediaId, tx) => {
  let userHistory = await tx.userHistory.findUnique({
    where: {
      userId_mediaId: {
        userId,
        mediaId,
      },
    },
    include: {
      media: true,
    },
  });

  if (!userHistory)
    userHistory = await tx.userHistory.create({
      data: {
        userId,
        mediaId,
      },
      include: {
        media: true,
      },
    });

  return userHistory;
};

const handleMovie = async (res, userId, type, tmdbId) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const mediaItem = await getMediaItem(tmdbId, type);
    if (!mediaItem) return res.status(400).json({ message: "Incomplete data" });

    const tx = await prisma.$transaction(async (tx) => {
      const userHistory = await handleAddToHistory(userId, mediaItem.id, tx);
      // // // console.log(userHistory);

      const watchItems = await tx.watchItem.create({
        data: {
          userHistoryId: userHistory.id,
          watchedAt: new Date(),
        },
      });

      return {
        userHistory,
        watchItems,
      };
    });

    res.status(201).json({
      message: "Successfully added media item to history",
      data: tx,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const handleShow = async (res, userId, type, tmdbId, showData) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const mediaItem = await getMediaItem(tmdbId, type);
    if (!mediaItem || !showData)
      return res.status(400).json({ message: "Incomplete data" });

    const tx = await prisma.$transaction(async (tx) => {
      const userHistory = await handleAddToHistory(userId, mediaItem.id, tx);
      const episodeInfo = showData.seasons.map((season) =>
        season.episodes
          .map((episode) => {
            const { id, seasonNumber, episodeNumber, title } = episode;
            if (!id || !seasonNumber || !episodeNumber)
              throw new Error("Incomplete Data, Action Aborted");
            return {
              userHistoryId: userHistory.id,
              episodeId: episode.id,
              seasonNumber: episode.seasonNumber,
              episodeNumber: episode.episodeNumber,
              title,
            };
          })
          .map((episode) => episode),
      );
      let watchItems = await tx.episodeWatch.createMany({
        data: episodeInfo.flat(),
      });

      return {
        userHistory,
        watchItems,
      };
    });

    res.status(201).json({
      message: "Successfully added media item to history",
      data: tx,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const handleEpisode = async (
  res,
  userId,
  type,
  tmdbId,
  seasonNumber,
  episodeNumber,
  showData,
) => {
  // // // console.log(tmdbId, seasonNumber, episodeNumber);
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const mediaItem = await getMediaItem(tmdbId, "show");
    const episodeInfo = await getEpisodeInfo(
      tmdbId,
      episodeNumber,
      seasonNumber,
    );
    // // // console.log(episodeInfo);

    if (!mediaItem || !showData || !episodeInfo)
      return res.status(400).json({ message: "Incomplete data" });

    const tx = await prisma.$transaction(async (tx) => {
      const userHistory = await handleAddToHistory(userId, mediaItem.id, tx);
      const watchItems = await tx.episodeWatch.create({
        data: {
          userHistoryId: userHistory.id,
          episodeId: episodeInfo.id,
          seasonNumber: episodeInfo.seasonNumber,
          episodeNumber: episodeInfo.episodeNumber,
          title: episodeInfo.title,
          stillPath: episodeInfo.stillPath,
        },
      });

      return {
        userHistory,
        watchItems,
      };
    });

    res.status(201).json({
      message: "Successfully added media item to history",
      data: tx,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export { getHistory, addToHistory };
