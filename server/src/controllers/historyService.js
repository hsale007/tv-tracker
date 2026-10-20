import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "../services/tmdbService.js";
import { prisma } from "../lib/prisma.js";
import getOrCreateMediaItem from "../utils/getOrCreateMediaItem.js";
import { AppError } from "../utils/AppError.js";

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

const addMovie = async (userId, tmdbId) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "movie");

  const results = await prisma.$transaction(async (tx) => {
    const userHistory = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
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

  return {
    message: "Successfully added media item to history",
    data: results,
  };
};

const addShow = async (userId, tmdbId) => {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");

  const results = await prisma.$transaction(async (tx) => {
    let userHistory = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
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
    let userHistory = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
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
    let userHistory = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    console.log(userHistory);
    const epiosdesAdded = await tx.episodeWatch.createMany({
      data: episodeList.map((episode) => ({
        ...episode,
        userHistoryId: userHistory.id,
      })),
    });
    console.log(epiosdesAdded.count);
    userHistory = await updateNextUp(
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
