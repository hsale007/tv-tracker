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

    console.log(nextUpEpisodes);

    return res.status(200).json({
      message: "Successfully retrived next up items",
      data: { title: "Next Up", data: nextUpEpisodes },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function addToHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  const { type, tmdbId } = req.params;
  const { episodeNumber, seasonNumber } = req.body || {};
  if (
    !type ||
    !tmdbId ||
    (type === "episode" && (!episodeNumber || !seasonNumber))
  )
    return res.status(400).json({ message: "Incomplete data" });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(401).json({ message: "Unauthorized" });

  if (type === "movie")
    return handleMovie(res, userId, "movie", parseInt(tmdbId));

  let showData;
  if (type === "show" || type === "episode")
    showData = await getMediaItemFromTmdb(parseInt(tmdbId), "show");

  if (type === "show")
    return handleShow(res, userId, "show", parseInt(tmdbId), showData);

  if (type === "episode")
    return handleEpisode(
      res,
      userId,
      parseInt(tmdbId),
      parseInt(seasonNumber),
      parseInt(episodeNumber),
      showData,
    );
}

const handleAddToHistory = async (userId, mediaId, tx) => {
  const userHistory = await tx.userHistory.upsert({
    where: {
      userId_mediaId: {
        userId,
        mediaId,
      },
    },
    update: {},
    create: { userId, mediaId },
    include: { media: true },
  });

  return userHistory;
};

const handleMovie = async (res, userId, type, tmdbId) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, type);
    if (!mediaItem) return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      const userHistory = await handleAddToHistory(userId, mediaItem.id, tx);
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
      data: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const handleShow = async (res, userId, type, tmdbId, showData) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, type);
    if (!mediaItem || !showData)
      return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      let userHistory = await handleAddToHistory(userId, mediaItem.id, tx);
      const episodeList = showData.seasons.flatMap((season) =>
        season?.episodes.map((episode) => {
          const { tmdbId, seasonNumber, episodeNumber, title } = episode;
          if (!tmdbId || !seasonNumber || !episodeNumber)
            throw new Error("Incomplete Data, Action Aborted");
          return {
            userHistoryId: userHistory.id,
            episodeId: tmdbId,
            seasonNumber: seasonNumber,
            episodeNumber: episodeNumber,
            title,
          };
        }),
      );

      if (!episodeList)
        throw new Error("Incomplete Episode List, Action Aborted");

      const incomingIds = episodeList.map((e) => e.episodeId);

      const existingWatchedItems = await tx.episodeWatch.findMany({
        where: {
          userHistoryId: userHistory.id,
          episodeId: { in: incomingIds },
        },
      });

      const existingIds = new Set(
        existingWatchedItems.map((item) => item.episodeId),
      );

      const newEpisodeList = episodeList.filter(
        (e) => !existingIds.has(e.episodeId),
      );

      const watchItems = await tx.episodeWatch.createMany({
        data: newEpisodeList,
      });

      const {
        nextEpisodeId,
        nextEpisodeTitle,
        nextEpisodeSeasonNumber,
        nextEpisodeNumber,
      } = userHistory;

      if (
        nextEpisodeId ||
        nextEpisodeTitle ||
        nextEpisodeSeasonNumber ||
        nextEpisodeNumber
      ) {
        userHistory = await tx.userHistory.update({
          where: { id: userHistory.id },
          data: {
            nextEpisodeId: null,
            nextEpisodeTitle: null,
            nextEpisodeSeasonNumber: null,
            nextEpisodeNumber: null,
          },
        });
      }

      return {
        userHistory,
        watchItems,
      };
    });

    res.status(201).json({
      message: "Successfully added media item to history",
      data: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const addNextUp = async (userHistory, seasonNo, episodeNo, seasons, tx) => {
  const nextSeasonNo = userHistory?.nextEpisodeSeasonNumber;
  const nextEpisodeNo = userHistory?.nextEpisodeNumber;
  if (
    nextSeasonNo !== null &&
    nextEpisodeNo !== null &&
    (nextSeasonNo > seasonNo ||
      (nextSeasonNo === seasonNo && nextEpisodeNo >= episodeNo))
  )
    return;

  let nextEpisode =
    seasons
      .find((season) => season.seasonNumber === seasonNo)
      ?.episodes.find((episode) => episode.episodeNumber === episodeNo + 1) ??
    seasons.find((season) => season.seasonNumber === seasonNo + 1)?.episodes[0];
  const { tmdbId, seasonNumber, episodeNumber, title } = nextEpisode;
  try {
    const updatedUserHistory = await tx.userHistory.update({
      where: { id: userHistory.id },
      data: {
        nextEpisodeId: tmdbId ?? null,
        nextEpisodeNumber: episodeNumber ?? null,
        nextEpisodeSeasonNumber: seasonNumber ?? null,
        nextEpisodeTitle: title ?? null,
      },
    });
    return updatedUserHistory;
  } catch (error) {
    throw error;
  }
};

const handleEpisode = async (
  res,
  userId,
  tmdbId,
  seasonNumber,
  episodeNumber,
  showData,
) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, "show");
    const episodeInfo = await getEpisodeInfo(
      tmdbId,
      episodeNumber,
      seasonNumber,
    );

    if (!mediaItem || !showData || !episodeInfo)
      return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      let userHistory = await handleAddToHistory(userId, mediaItem.id, tx);
      const updatedUserHistory = await addNextUp(
        userHistory,
        seasonNumber,
        episodeNumber,
        showData?.seasons,
        tx,
      );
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
      if (updatedUserHistory) userHistory = updatedUserHistory;
      return {
        userHistory,
        watchItems,
      };
    });
    res.status(201).json({
      message: "Successfully added media item to history",
      data: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

async function deleteFromHistory(req, res) {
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

    res
      .status(200)
      .json({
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

export { getHistory, addToHistory, getNextUp, deleteFromHistory };
