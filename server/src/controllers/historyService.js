import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "../services/tmdbService.js";
import { prisma } from "../lib/prisma.js";
import getOrCreateMediaItem from "../utils/getOrCreateMediaItem.js";
import { AppError } from "../utils/AppError.js";
import { calculateNextEpisode } from "./historyProgress.js";

const errorStatus = (code) => {};

const getEpisodeItem = (episode) => {
  const { tmdbId, seasonNumber, episodeNumber, title } = episode;
  if (!tmdbId || !seasonNumber || !episodeNumber)
    throw new AppError("Incomplete Data, Action Aborted", 404, "TMDB_BAD_DATA");
  return {
    episodeId: tmdbId,
    seasonNumber: seasonNumber,
    episodeNumber: episodeNumber,
    title,
  };
};

const getOrCreateHistoryItem = async (userId, mediaId, tx) => {
  const historyItem = await prisma.historyItem.upsert({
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
  return historyItem;
};

const removeFromWatchList = async (userId, mediaId, tx) => {
  const watchList = await tx.user.findUnique({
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

const updateNextUp = async (historyItem, seasonNo, episodeNo, seasons, tx) => {
  const nextSeasonNo = historyItem?.nextEpisodeSeasonNumber;
  const nextEpisodeNo = historyItem?.nextEpisodeNumber;
  console.log(seasonNo, episodeNo);
  if (
    nextSeasonNo !== null &&
    nextEpisodeNo !== null &&
    (nextSeasonNo > seasonNo ||
      (nextSeasonNo === seasonNo && nextEpisodeNo >= episodeNo))
  )
    return historyItem;

  const nextEpisode =
    calculateNextEpisode(seasons.flatMap((season) => season.epsodes)) ?? {};
  console.log(nextEpisode);
  const { tmdbId, seasonNumber, episodeNumber, title, stillPath } = nextEpisode;
  const updatedhistoryItem = await tx.historyItem.update({
    where: { id: historyItem.id },
    data: {
      nextEpisodeId: tmdbId ?? null,
      nextEpisodeNumber: episodeNumber ?? null,
      nextEpisodeSeasonNumber: seasonNumber ?? null,
      nextEpisodeTitle: title ?? null,
      nextEpisodeStillPath: stillPath,
    },
    include: { media: true },
  });
  return updatedhistoryItem;
};

const addMovie = async (userId, tmdbId) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "movie");

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const watchItems = await tx.watchItem.create({
      data: {
        historyItemId: historyItem.id,
        watchedAt: new Date(),
      },
    });

    return {
      historyItem,
      watchItems,
    };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const addShow = async (userId, tmdbId) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");

  const results = await prisma.$transaction(async (tx) => {
    let historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const episodeList = showData.seasons.flatMap((season) =>
      season?.episodes.map((episode) => getEpisodeItem(episode)),
    );
    if (!episodeList)
      throw new AppError(
        "Incomplete Episode List, Action Aborted",
        404,
        "EPISODES_NOT_FOUND",
      );

    const incomingIds = episodeList.map((e) => e.episodeId);

    const existingWatchedItems = await tx.episodeWatch.findMany({
      where: {
        historyItemId: historyItem.id,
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

    historyItem = await updateNextUp(
      historyItem,
      episodeList[episodeList.length - 1].seasonNumber,
      episodeList[episodeList.length - 1].episodeNumber,
      showData.seasons,
      tx,
    );

    return {
      historyItem,
      watchItems,
    };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const addEpisode = async (userId, tmdbId, seasonNumber, episodeNumber) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const episodeInfo = await getEpisodeInfo(tmdbId, episodeNumber, seasonNumber);

  const results = await prisma.$transaction(async (tx) => {
    let historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    historyItem = await updateNextUp(
      historyItem,
      seasonNumber,
      episodeNumber,
      showData?.seasons,
      tx,
    );
    const watchItems = await tx.episodeWatch.create({
      data: {
        historyItemId: historyItem.id,
        episodeId: episodeInfo.id,
        seasonNumber: episodeInfo.seasonNumber,
        episodeNumber: episodeInfo.episodeNumber,
        title: episodeInfo.title,
        stillPath: episodeInfo.stillPath,
      },
    });
    return {
      historyItem,
      watchItems,
    };
  });
  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const addSeason = async (userId, tmdbId, seasonNumber) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const season = showData.seasons.find(
    (season) => season.seasonNumber === seasonNumber,
  );
  if (!season)
    throw new AppError(
      `Can't fetch selected season, please select season from 1 - ${showData.seasons[showData.seasons.length - 1].seasonNumber}`,
      404,
      "TMDB_BAD_DATA",
    );
  const episodeList = season?.episodes.map((episode) =>
    getEpisodeItem(episode),
  );
  if (!episodeList || episodeList.length !== season?.episodes?.length)
    throw new AppError("Incomplete Data, Action Aborted", 404, "TMDB_BAD_DATA");

  const results = await prisma.$transaction(async (tx) => {
    let historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    console.log(historyItem);
    const epiosdesAdded = await tx.episodeWatch.createMany({
      data: episodeList.map((episode) => ({
        ...episode,
        historyItemId: historyItem.id,
      })),
    });
    console.log(epiosdesAdded.count);
    historyItem = await updateNextUp(
      userHistory,
      seasonNumber,
      episodeList[episodeList.length - 1].episodeNumber,
      showData.seasons,
      tx,
    );
    return { userHistory, epiosdesAdded };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const addEpisodesThrough = async (userId, tmdbId, seasonNo, episodeNo) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  console.log(mediaItem.title);

  const seasons = showData.seasons.filter(
    ({ seasonNumber }) => seasonNumber <= seasonNo,
  );

  const episodeList = seasons.flatMap((season) =>
    season?.episodes
      .filter(
        (episode) =>
          season.seasonNumber < seasonNo || episode.episodeNumber <= episodeNo,
      )
      .map((episode) => {
        return getEpisodeItem(episode);
      }),
  );
  if (!episodeList)
    throw new AppError("Incomplete Data, Action Aborted", 404, "TMDB_BAD_DATA");

  const results = await prisma.$transaction(async (tx) => {
    let userHistory = await getOrCreateHistoryItem(userId, mediaItem.id, tx);

    const episodesAdded = await tx.episodeWatch.createMany({
      data: episodeList.map((e) => ({
        ...e,
        userHistoryId: userHistory.id,
      })),
    });
    userHistory = await updateNextUp(
      userHistory,
      seasonNo,
      episodeNo,
      showData.seasons,
      tx,
    );
    return { userHistory, episodesAdded };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const getMediaStatus = async (userId, type, tmdbId) => {
  console.log(userId, tmdbId, type);
  const mediaItem = await getOrCreateMediaItem(tmdbId, type);
  const userHistory = await prisma.userHistory.findUnique({
    where: {
      userId_mediaId: { userId, mediaId: mediaItem.id },
    },
  });
  if (!userHistory) {
  }
};

export {
  addMovie,
  addShow,
  addEpisode,
  addSeason,
  addEpisodesThrough,
  getMediaStatus,
};
