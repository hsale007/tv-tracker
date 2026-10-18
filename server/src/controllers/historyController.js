import { response } from "express";
import { prisma } from "../lib/prisma.js";
import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "../services/tmdbService.js";
import getMediaItem from "../utils/getMediaItem.js";
import normalizeHistoryItems from "../utils/normalizeHistory.js";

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

async function addMediaToHistory(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id: userId } = req.user;
  const { type, tmdbId, seasonNo } = req.params;
  console.log(type, tmdbId);
  if (!type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });
  if (type !== "show" && type !== "movie")
    return res
      .status(400)
      .json({ message: "Type must either be show or movie" });
  let userWatchlist;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lists: true },
    });
    userWatchlist = user.lists.find((list) => list.type === "watchlist");
    if (!user) return res.status(401).json({ message: "Unauthorized" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }

  if (type === "movie")
    return addMovieToHistory(res, userId, parseInt(tmdbId), userWatchlist);

  if (type === "show")
    return addShowToHistory(
      res,
      userId,
      parseInt(tmdbId),
      parseInt(seasonNo),
      userWatchlist,
    );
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

const addHistoryItem = async (userId, mediaId, userWatchlist, tx) => {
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
  await removeFromWatchList(userWatchlist, mediaId, tx);
  return userHistory;
};

const removeFromWatchList = async (listId, mediaId, tx) => {
  const { count: deleteItemsCount } = await tx.listItems.deleteMany({
    where: {
      listId,
      mediaId,
    },
  });
  console.log(deleteItemsCount);
};

const addMovieToHistory = async (res, userId, tmdbId, userWatchlist) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, "movie");
    if (!mediaItem) return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      const userHistory = await addHistoryItem(
        userId,
        mediaItem.id,
        userWatchlist.id,
        tx,
      );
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

    return res.status(201).json({
      message: "Successfully added media item to history",
      data: results,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const addShowToHistory = async (
  res,
  userId,
  tmdbId,
  seasonNo = null,
  userWatchlist,
) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, "show");
    const showData = await getMediaItemFromTmdb(tmdbId, "show");
    if (!mediaItem || !showData)
      return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      let userHistory = await addHistoryItem(
        userId,
        mediaItem.id,
        userWatchlist.id,
        tx,
      );
      const seasons = isNaN(seasonNo)
        ? showData.seasons
        : showData.seasons.filter((season) => season.seasonNumber === seasonNo);
      if (!seasons) return res.status(400).json({ message: "Incomplete data" });
      const episodeList = seasons.flatMap((season) =>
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
      console.log(episodeList);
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

      userHistory = await updateNextUp(
        userHistory,
        seasonNo,
        episodeList[episodeList.length - 1].episodeNumber,
        showData.seasons,
        tx,
      );

      return {
        userHistory,
        watchItems,
      };
    });

    return res.status(201).json({
      message: "Successfully added media item to history",
      data: results,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const updateNextUp = async (userHistory, seasonNo, episodeNo, seasons, tx) => {
  const nextSeasonNo = userHistory?.nextEpisodeSeasonNumber;
  const nextEpisodeNo = userHistory?.nextEpisodeNumber;
  console.log(seasonNo, episodeNo);
  if (
    nextSeasonNo !== null &&
    nextEpisodeNo !== null &&
    (nextSeasonNo > seasonNo ||
      (nextSeasonNo === seasonNo && nextEpisodeNo >= episodeNo))
  )
    return userHistory;

  let nextEpisode =
    seasonNo === null || episodeNo === null
      ? {}
      : (seasons
          .find((season) => season.seasonNumber === seasonNo)
          ?.episodes.find(
            (episode) => episode.episodeNumber === episodeNo + 1,
          ) ??
        seasons.find((season) => season.seasonNumber === seasonNo + 1)
          ?.episodes[0]);
  console.log(nextEpisode);
  const { tmdbId, seasonNumber, episodeNumber, title, stillPath } = nextEpisode;
  console.log(stillPath);
  const updatedUserHistory = await tx.userHistory.update({
    where: { id: userHistory.id },
    data: {
      nextEpisodeId: tmdbId ?? null,
      nextEpisodeNumber: episodeNumber ?? null,
      nextEpisodeSeasonNumber: seasonNumber ?? null,
      nextEpisodeTitle: title ?? null,
      nextEpisodeStillPath: stillPath,
    },
  });
  return updatedUserHistory;
};

const handleEpisode = async (
  res,
  userId,
  tmdbId,
  seasonNumber,
  episodeNumber,
  userWatchlist,
) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, "show");
    const showData = await getMediaItemFromTmdb(tmdbId, "show");
    const episodeInfo = await getEpisodeInfo(
      tmdbId,
      episodeNumber,
      seasonNumber,
    );

    if (!mediaItem || !showData || !episodeInfo)
      return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      let userHistory = await addHistoryItem(
        userId,
        mediaItem.id,
        userWatchlist,
        tx,
      );
      userHistory = await updateNextUp(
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

export {
  getHistory,
  addMediaToHistory,
  getNextUp,
  deleteMediaFromHistory,
  addEpisodeToHistory,
  deleteEpisodeFromHistory,
};
