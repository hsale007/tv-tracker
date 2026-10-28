import {
  getEpisodeInfo,
  getMediaItem as getMediaItemFromTmdb,
} from "./tmdbService.js";
import { prisma } from "../lib/prisma.js";
import {
  getOrCreateMediaItem,
  getMediaItem,
} from "../services/mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import {
  calculateNextEpisode,
  getNextEpisode,
} from "../controllers/historyProgress.js";

const historyItemSelect = {
  id: true,
  userId: true,
};

const mediaItemSelect = {
  type: true,
  tmdbId: true,
  title: true,
  releaseDate: true,
  posterPath: true,
  backdropPath: true,
};

const errorStatus = (code) => {};

const getEpisodeItem = (episode, historyItemId) => {
  const { tmdbId, seasonNumber, episodeNumber, title } = episode;
  if (!tmdbId || !seasonNumber || !episodeNumber)
    throw new AppError("Incomplete Data, Action Aborted", 404, "TMDB_BAD_DATA");
  return {
    historyItemId,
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
    select: {
      ...historyItemSelect,
      media: { select: { ...mediaItemSelect } },
    },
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
  const currShowProgress = await tx.showProgress.findUnique({
    where: { historyItemId: historyItem.id },
    omit: {
      id: true,
      historyItemId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!currShowProgress)
    return await prisma.showProgress.create({
      data: {
        historyItemId: historyItem.id,
        nextEpisodeId: null,
        nextEpisodeSeasonNumber: null,
        nextEpisodeNumber: null,
        nextEpisodeTitle: null,
        nextEpisodeStillPath: null,
      },
      omit: {
        id: true,
        historyItemId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

  if (currShowProgress) {
    const { caughtUp, nextEpisodeSeasonNumber, nextEpisodeNumber } =
      currShowProgress;

    if (
      caughtUp ||
      (nextEpisodeSeasonNumber &&
        nextEpisodeNumber &&
        nextEpisodeSeasonNumber !== seasonNo &&
        nextEpisodeNumber !== episodeNo)
    )
      return currShowProgress;
  }
  const watchedEpisodes = await tx.episodeWatch.findMany({
    where: { historyItemId: historyItem.id },
  });

  const nextEpisode = calculateNextEpisode(
    seasons
      .filter((season) => season.seasonNumber >= seasonNo)
      .flatMap((season) => season.episodes),
    watchedEpisodes,
  );
  const updatedShowProgress = await tx.showProgress.update({
    where: { historyItemId: historyItem.id },
    data: { ...nextEpisode },
    omit: {
      id: true,
      historyItemId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return updatedShowProgress;
};

async function addMovieToHistory(userId, tmdbId) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "movie");

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const watchItem = await tx.watchItem.create({
      data: {
        historyItemId: historyItem.id,
        watchedAt: new Date(),
      },
      select: {
        id: true,
        watchedAt: true,
      },
    });

    return {
      historyItem,
      watchItem,
    };
  });

  return {
    message: "Successfully added movie to history",
    data: results,
  };
}

async function addShowToHistory(userId, tmdbId) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const episodeList = showData.seasons.flatMap((season) =>
      season.episodes?.map((episode) =>
        getEpisodeItem(episode, historyItem.id),
      ),
    );
    if (!episodeList || episodeList.length === 0)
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
      select: { episodeId: true },
    });

    const existingIds = new Set(existingWatchedItems);

    const newEpisodeList = episodeList.filter(
      (e) => !existingIds.has(e.episodeId),
    );

    const watchItemsCount = await tx.episodeWatch.createMany({
      data: newEpisodeList,
    });

    const showProgress = await tx.showProgress.upsert({
      where: {
        historyItemId: historyItem.id,
      },
      update: {
        nextEpisodeId: null,
        nextEpisodeSeasonNumber: null,
        nextEpisodeNumber: null,
        nextEpisodeTitle: null,
        nextEpisodeStillPath: null,
        caughtUp: true,
      },
      create: {
        historyItemId: historyItem.id,
        nextEpisodeId: null,
        nextEpisodeSeasonNumber: null,
        nextEpisodeNumber: null,
        nextEpisodeTitle: null,
        nextEpisodeStillPath: null,
        caughtUp: true,
      },
      omit: {
        id: true,
        historyItemId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      historyItem,
      watchItems: episodeList,
      showProgress,
    };
  });

  return {
    message: "Successfully added show to history",
    data: results,
  };
}

async function addEpisodeToHistory(
  userId,
  tmdbId,
  seasonNumber,
  episodeNumber,
) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const episodeInfo = showData.seasons
    .find((season) => season.seasonNumber === seasonNumber)
    ?.episodes.find((episode) => episode.episodeNumber === episodeNumber);
  if (!episodeInfo)
    throw new AppError(
      "This episode does not exist, please enter valid input",
      404,
      "EPISODE_NOT_FOUND",
    );

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const watchItem = await tx.episodeWatch.create({
      data: {
        historyItemId: historyItem.id,
        episodeId: episodeInfo.tmdbId,
        seasonNumber: episodeInfo.seasonNumber,
        episodeNumber: episodeInfo.episodeNumber,
        title: episodeInfo.title,
        stillPath: episodeInfo.stillPath,
      },
      omit: {
        historyItemId: true,
        createdAt: true,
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
      historyItem,
      watchItem,
      showProgress,
    };
  });
  return {
    message: "Successfully added episode to history",
    data: results,
  };
}

async function addSeasonToHistory(userId, tmdbId, seasonNumber) {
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
}

async function addEpisodesThroughToHistory(
  userId,
  tmdbId,
  seasonNo,
  episodeNo,
) {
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
}

async function getMediaStatus(userId, type, tmdbId) {
  const mediaItem = await getMediaItem(tmdbId, type);
  const message = "Successfully retrieved history status of media";
  if (!mediaItem)
    return {
      message,
      data: { inHistory: false, watchStatus: "none" },
    };
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      userId_mediaId: { userId, mediaId: mediaItem.id },
    },
    include: { showProgress: true, media: true },
  });
  if (!historyItem)
    return {
      message,
      data: { inHistory: false, watchStatus: "none" },
    };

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
}

async function getSeasonStatus(userId, tmdbId, seasonNo) {
  const mediaItem = await getMediaItem(tmdbId, "show");
  const message = "Successfully retrieved history status of media";
  if (!mediaItem)
    return {
      message,
      data: { inHistory: false, watchStatus: "none" },
    };
  const historyItem = await prisma.historyItem.findUnique({
    where: { userId_mediaId: { userId, mediaId: mediaItem.id } },
  });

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
}

async function getEpisodeStatus(userId, tmdbId, seasonNo, episodeNo) {
  const mediaItem = await getMediaItem(tmdbId, "show");
  const message = "Successfully retrieved history status of media";
  if (!mediaItem)
    return {
      message,
      data: { inHistory: false, watchStatus: "none" },
    };
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      userId_mediaId: {
        userId,
        mediaId: mediaItem.id,
      },
    },
  });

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

async function deleteMediaFromHistory(userId, tmdbId, type) {
  const mediaItem = await getMediaItem(tmdbId, type);
  if (!mediaItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  try {
    const deletedHistoryItem = await prisma.historyItem.delete({
      where: {
        userId_mediaId: { userId, mediaId: mediaItem.id },
      },
      select: {
        media: true,
      },
    });

    return {
      message: "Successfully removed media from history",
      data: { item: deletedHistoryItem },
    };
  } catch (error) {
    if (error?.code === "P2025") {
      throw new AppError(
        "Record does not exist, nothing was deleted",
        404,
        "NO_MATCHING_RECORD",
      );
    }
    return next(error);
  }
}

async function deleteEpisodeFromHistory(userId, tmdbId, seasonNo, episodeNo) {
  const mediaItem = await getMediaItem(tmdbId, "show");
  if (!mediaItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      userId_mediaId: {
        userId,
        mediaId: mediaItem.id,
      },
    },
    include: { media: true },
  });
  const results = await prisma.$transaction(async (tx) => {
    const deletedEpisodes = await tx.episodeWatch.deleteMany({
      where: {
        historyItemId: historyItem.id,
        seasonNumber: seasonNo,
        ...(episodeNo !== undefined && { episodeNumber: episodeNo }),
      },
    });
    if (deletedEpisodes.count === 0)
      throw new AppError(
        "Record does not exist, nothing was deleted",
        404,
        "NO_MATCHING_RECORD",
      );
    const watchedEpisodes = await tx.episodeWatch.findMany({
      where: {
        historyItemId: historyItem.id,
      },
    });
    const showData = await getMediaItemFromTmdb(tmdbId, "show");
    const nextEpisode = calculateNextEpisode(
      showData.seasons.flatMap((season) => season.episodes),
      watchedEpisodes,
    );

    const showProgress = await tx.showProgress.update({
      where: {
        historyItemId: historyItem.id,
      },
      data: {
        ...nextEpisode,
      },
      include: {
        historyItem: true,
      },
    });
    return {
      deletedEpisodes,
      updatedHistoryItem: {
        updatedHistoryItem: showProgress.historyItem,
        showProgress,
      },
    };
  });

  return {
    message:
      episodeNo !== undefined
        ? "Successfully removed episode from history"
        : "Successfully removed season from history",
    data: {
      mediaItem: historyItem.media,
      count: results.deletedEpisodes.count,
      historyItem: results.updatedHistoryItem,
    },
  };
}

const validateHistoryItemOwnership = async (userId, historyItemId) => {
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      id: historyItemId,
    },
  });
  if (!historyItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  if (historyItem.userId !== userId)
    throw new AppError(
      "You do not have permission to modify this item",
      403,
      "FORBIDDEN",
    );
  return historyItem;
};

async function deleteHistoryItem(userId, historyItemId) {
  await validateHistoryItemOwnership(userId, historyItemId);
  const deletedItem = await prisma.historyItem.delete({
    where: {
      id: historyItemId,
    },
  });
  return {
    message: "Successfully deleted history item",
    data: { item: deletedItem },
  };
}

async function deleteMovieWatchItem(userId, watchItemId) {
  const watchItem = await prisma.watchItem.findUnique({
    where: {
      id: watchItemId,
    },
  });
  if (!watchItem)
    throw new AppError("Watch item not found", 404, "WATCH_ITEM_NOT_FOUND");

  const historyItemId = watchItem.historyItemId;
  await validateHistoryItemOwnership(userId, historyItemId);

  await prisma.$transaction(async (tx) => {
    const watches = await tx.watchItem.count({
      where: { historyItemId },
    });
    if (watches === 1)
      await tx.historyItem.delete({ where: { id: historyItemId } });
    else await tx.watchItem.delete({ where: { id: watchItemId } });
  });

  return {
    message: "Successfully deleted watch item",
    data: { item: watchItem },
  };
}

async function deleteEpisodeWatchItem(userId, watchItemId) {
  const watchedEpisode = await prisma.episodeWatch.findUnique({
    where: { id: watchItemId },
  });
  if (!watchedEpisode)
    throw new AppError("Watch item not found", 404, "WATCH_ITEM_NOT_FOUND");
  const historyItemId = watchedEpisode.historyItemId;
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      id: historyItemId,
    },
    include: {
      showProgress: true,
    },
  });
  if (!historyItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  if (historyItem.userId !== userId)
    throw new AppError(
      "You do not have permission to modify this item",
      403,
      "FORBIDDEN",
    );

  await prisma.$transaction(async (tx) => {
    const episodeWatchCount = await tx.episodeWatch.count({
      where: { historyItemId },
    });
    if (episodeWatchCount === 1) {
      await tx.historyItem.delete({ where: { id: historyItemId } });
      return;
    }

    const sameEpisodeWatchCount = await tx.episodeWatch.count({
      where: { episodeId: watchedEpisode.episodeId },
    });

    if (sameEpisodeWatchCount === 1) {
      const needsNewNextUp =
        showProgress.caughtUp ||
        showProgress.nextEpisodeSeasonNumber > watchedEpisode.seasonNumber ||
        (showProgress.nextEpisodeSeasonNumber === watchedEpisode.seasonNumber &&
          showProgress.nextEpisodeSeasonNumber > watchedEpisode.episodeNumber);
      if (needsNewNextUp) {
        const nextEpisode = {
          nextEpisodeId: watchedEpisode.episodeId,
          nextEpisodeTitle: watchedEpisode.title,
          nextEpisodeSeasonNumber: watchedEpisode.seasonNumber,
          nextEpisodeNumber: watchedEpisode.episodeNumber,
          nextEpisodeStillPath: watchedEpisode.stillPath,
          caughtUp: false,
        };
        const updatedShowProgress = await tx.showProgress.update({
          where: { id: showProgress.id },
          data: {
            ...nextEpisode,
          },
        });
        console.log(updatedShowProgress);
      }
    }
    await tx.episodeWatch.delete({ where: { id: watchItemId } });
  });

  return {
    message: "Successfully deleted watch item",
    data: { item: watchedEpisode },
  };
}

async function getHistory(userId) {
  const historyItems = await prisma.historyItem.findMany({
    where: { userId },
    select: {
      id: true,
      createdAt: true,
      media: {
        select: {
          type: true,
          tmdbId: true,
          title: true,
          releaseDate: true,
          posterPath: true,
          backdropPath: true,
        },
      },
    },
  });
  return {
    message: "Succesfully retrieved history items.",
    data: { historyItems },
  };
}

async function getNextUp(userId) {
  const nextUpItems = await prisma.historyItem.findMany({
    where: {
      userId,
      showProgress: {
        nextEpisodeId: { not: null },
        caughtUp: false,
      },
    },
    select: {
      media: {
        select: {
          type: true,
          tmdbId: true,
          title: true,
          releaseDate: true,
          posterPath: true,
          backdropPath: true,
        },
      },
      showProgress: {
        select: {
          nextEpisodeId: true,
          nextEpisodeTitle: true,
          nextEpisodeSeasonNumber: true,
          nextEpisodeNumber: true,
          nextEpisodeStillPath: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
  return {
    message: "Successfully retrieved next up items",
    data: {
      nextUpItems,
    },
  };
}

async function getHistoryItem(userId, historyItemId) {
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      id: historyItemId,
    },
    select: {
      ...historyItemSelect,
      media: { select: { type: true } },
    },
  });
  if (!historyItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  if (historyItem.userId !== userId)
    throw new AppError(
      "You do not have permission to modify this item",
      403,
      "FORBIDDEN",
    );

  let watchItems;
  const mediaType = historyItem.media.type;

  if (mediaType === "movie")
    watchItems = await prisma.watchItem.findMany({ where: { historyItemId } });
  else if (mediaType === "show")
    watchItems = await prisma.episodeWatch.findMany({
      where: { historyItemId },
    });

  return {
    message: "Successfully retrieved history item",
    data: {
      historyItem: {
        historyItemId,
        watchItems,
      },
    },
  };
}

async function getRecentlyWatched(userId) {
  const historyItems = await prisma.historyItem.findMany({
    where: { userId },
    select: { id: true },
  });

  const historyItemIds = historyItems.map((historyItem) => historyItem.id);

  const watchitems = await prisma.watchItem.findMany({
    where: {
      historyItemId: { in: historyItemIds },
    },
    orderBy: { watchedAt: "asc" },
  });

  const episodeWatches = await prisma.episodeWatch.findMany({
    where: {
      historyItemId: { in: historyItemIds },
    },
    orderBy: [
      { watchedAt: "asc" },
      { seasonNumber: "asc" },
      { episodeNumber: "asc" },
    ],
  });

  const allWatchedItems = [...watchitems, ...episodeWatches].sort(
    (a, b) => new Date(a.watchedAt) - new Date(b.watchedAt),
  );

  console.log(allWatchedItems);

  return {};
}

export {
  addMovieToHistory,
  addShowToHistory,
  addEpisodeToHistory,
  addSeasonToHistory,
  addEpisodesThroughToHistory,
  getMediaStatus,
  getSeasonStatus,
  getEpisodeStatus,
  deleteMediaFromHistory,
  deleteEpisodeFromHistory,
  deleteHistoryItem,
  deleteMovieWatchItem,
  deleteEpisodeWatchItem,
  getHistory,
  getRecentlyWatched,
  getNextUp,
  getHistoryItem,
};
