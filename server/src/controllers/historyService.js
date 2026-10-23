import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "../services/tmdbService.js";
import { prisma } from "../lib/prisma.js";
import getOrCreateMediaItem from "../utils/getOrCreateMediaItem.js";
import { AppError } from "../utils/AppError.js";
import { calculateNextEpisode, getNextEpisode } from "./historyProgress.js";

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
  if (
    nextSeasonNo !== null &&
    nextEpisodeNo !== null &&
    (nextSeasonNo > seasonNo ||
      (nextSeasonNo === seasonNo && nextEpisodeNo >= episodeNo))
  )
    return historyItem;

  const nextEpisode = getNextEpisode(
    seasons
      .filter((season) => season.seasonNumber >= seasonNo)
      .flatMap((season) => season.episodes),
    seasonNo,
    episodeNo,
  );
  const updatedShowProgress = await prisma.showProgress.upsert({
    where: { historyItemId: historyItem.id },
    update: { ...nextEpisode },
    create: {
      historyItemId: historyItem.id,
      ...nextEpisode,
    },
  });
  return updatedShowProgress;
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
    const showProgress = await updateNextUp(
      historyItem,
      seasonNumber,
      episodeNumber,
      showData?.seasons,
      tx,
    );
    return {
      historyItem: { ...historyItem, showProgress },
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
    const showProgress = await updateNextUp(
      historyItem,
      seasonNumber,
      episodeList[episodeList.length - 1].episodeNumber,
      showData.seasons,
      tx,
    );
    return { historyItem: { ...historyItem, showProgress }, epiosdesAdded };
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
    let historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);

    const episodesAdded = await tx.episodeWatch.createMany({
      data: episodeList.map((e) => ({
        ...e,
        historyItemId: historyItem.id,
      })),
    });
    historyItem = await updateNextUp(
      historyItem,
      seasonNo,
      episodeNo,
      showData.seasons,
      tx,
    );
    return { historyItem, episodesAdded };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const getMediaStatus = async (userId, type, tmdbId) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, type);
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      userId_mediaId: { userId, mediaId: mediaItem.id },
    },
    include: { showProgress: true, media: true },
  });
  const message = "Successfully retrieved history status of media";
  if (!historyItem) {
    return {
      message,
      data: { inHistory: false, watchStatus: "none" },
    };
  }

  if (type === "movie") {
    return {
      message,
      data: { inHistory: true, watchStatus: "completed" },
    };
  }

  if (type === "show") {
    let watchStatus = "none";
    const showProgress = historyItem.showProgress;
    const mediaItem = historyItem.media;
    if (showProgress?.caughtUp && mediaItem?.status === "ended")
      watchStatus = "completed";
    else if (showProgress?.caughtUp) watchStatus = "caught_up";
    else watchStatus = "partial";
    return {
      message,
      data: { inHistory: true, watchStatus },
    };
  }
};

const getSeasonStatus = async (userId, tmdbId, seasonNo) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const historyItem = await prisma.historyItem.findUnique({
    where: { userId_mediaId: { userId, mediaId: mediaItem.id } },
  });

  const message = "Successfully retrieved history status of media";
  if (!historyItem)
    return {
      message,
      data: { inHistory: false },
    };

  const watchedEpisodes = await prisma.episodeWatch.findMany({
    where: {
      historyItemId: historyItem.id,
      seasonNumber: seasonNo,
    },
  });
  let watchStatus = "none";
  // if (watchedEpisodes.length === 0)
  //   return { message, data: { inHistory: true, watchStatus } };

  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const uniqueWatchedEpisodes = new Set(
    watchedEpisodes.map((e) => e.episodeId),
  );
  const episodeList = new Set(
    showData.seasons
      .find((season) => season.seasonNumber === seasonNo)
      ?.episodes.map((e) => e.tmdbId),
  );

  if (!episodeList || episodeList.size === 0)
    throw new AppError("NADA", 400, "SEASON_NOT_FOUND");

  if (episodeList.size === uniqueWatchedEpisodes.size)
    watchStatus = "completed";
  else watchStatus = "partial";

  return { message, data: { inHistory: true, watchStatus } };
};

async function getEpisodeStatus(userId, tmdbId, seasonNo, episodeNo) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      userId_mediaId: {
        userId,
        mediaId: mediaItem.id,
      },
    },
  });

  const message = "Successfully retrieved history status of media";
  let watchStatus = "none";
  if (!historyItem) {
    return { message, data: { inHistory: false, watchStatus } };
  }
  const episodeItem = await prisma.episodeWatch.findFirst({
    where: {
      historyItemId: historyItem.id,
      seasonNumber: seasonNo,
      episodeNumber: episodeNo,
    },
  });
  if (episodeItem) watchStatus = "complete";
  return { message, data: { inHistory: true, watchStatus } };
}

export {
  addMovie,
  addShow,
  addEpisode,
  addSeason,
  addEpisodesThrough,
  getMediaStatus,
  getSeasonStatus,
  getEpisodeStatus,
};
