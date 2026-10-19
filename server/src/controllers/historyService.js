import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "../services/tmdbService.js";
import { prisma } from "../lib/prisma.js";
import getMediaItem from "../utils/getMediaItem.js";

const addHistoryItem = async (userId, mediaId, tx) => {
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
  await removeFromWatchList(userId, mediaId, tx);
  return userHistory;
};

const removeFromWatchList = async (userId, mediaId, tx) => {
  const watchList = await prisma.user.findUnique({
    where: { id: userId },
    include: { lists: { where: { type: "watchlist" } } },
  });
  const { count: deleteItemsCount } = await tx.listItems.deleteMany({
    where: {
      listId: watchList.id,
      mediaId,
    },
  });
  console.log(deleteItemsCount);
};

const addMovie = async (res, userId, tmdbId) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, "movie");
    if (!mediaItem) return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      const userHistory = await addHistoryItem(userId, mediaItem.id, tx);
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

const addShow = async (res, userId, tmdbId) => {
  try {
    const mediaItem = await getMediaItem(tmdbId, "show");
    const showData = await getMediaItemFromTmdb(tmdbId, "show");
    if (!mediaItem || !showData)
      return res.status(400).json({ message: "Incomplete data" });

    const results = await prisma.$transaction(async (tx) => {
      let userHistory = await addHistoryItem(
        userId,
        mediaItem.id,

        tx,
      );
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

      userHistory = await updateNextUp(
        userHistory,
        episodeList[episodeList.length - 1].seasonNumber,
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
    seasons
      .find((season) => season.seasonNumber === seasonNo)
      ?.episodes.find((episode) => episode.episodeNumber === episodeNo + 1) ??
    seasons.find((season) => season.seasonNumber === seasonNo + 1)
      ?.episodes[0] ??
    {};
  console.log(nextEpisode);
  const { tmdbId, seasonNumber, episodeNumber, title, stillPath } = nextEpisode;
  const updatedUserHistory = await tx.userHistory.update({
    where: { id: userHistory.id },
    data: {
      nextEpisodeId: tmdbId ?? null,
      nextEpisodeNumber: episodeNumber ?? null,
      nextEpisodeSeasonNumber: seasonNumber ?? null,
      nextEpisodeTitle: title ?? null,
      nextEpisodeStillPath: stillPath,
    },
    include: { media: true },
  });
  return updatedUserHistory;
};

const addEpisode = async (res, userId, tmdbId, seasonNumber, episodeNumber) => {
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
      let userHistory = await addHistoryItem(userId, mediaItem.id, tx);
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

const addSeason = async (res, userId, tmdbId, seasonNumber) => {};
export { addMovie, addShow, addEpisode, addSeason };
