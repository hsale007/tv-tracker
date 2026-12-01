import { getMediaItem as getMediaItemFromTmdb } from "./tmdbService.js";
import { prisma } from "../lib/prisma.js";
import { getOrCreateMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import {
  mapTmdbEpisodeToEpisodeWatch,
  getUserSelectedEpisode,
  episodesWatchedAtMapping,
  getAiredEpisodesList,
  showProgessSelect,
} from "./historyHelpers.js";
import {
  errorStatus,
  getOrCreateHistoryItem,
  updateNextUp,
} from "./historyServiceHelpers.js";
import { getReleasedWatchedAt } from "../utils/dateHelper.js";

const sortNewlyAddedEpisodes = (addedEpisodes) => {
  return addedEpisodes.sort((a, b) => {
    const dateA = new Date(a.watchedAt).getTime();
    const dateB = new Date(b.watchedAt).getTime();
    if (dateA !== dateB) return dateB - dateA;
    return b.id - a.id;
  });
};

const removeFromWatchlist = async ({ userId, mediaId, tx }) => {
  const watchListItem = await tx.listItems.findFirst({
    where: { list: { user: { id: userId } }, mediaId },
    select: { id: true },
  });

  if (watchListItem) {
    await tx.listItems.deleteMany({
      where: { id: watchListItem.id },
    });
  }
  return {
    ...(watchListItem
      ? { removedFromWatchlist: true, watchlistItemId: watchListItem.id }
      : { removedFromWatchList: false }),
  };
};

const findAllUnwatchedEpisodes = async (episodeList, historyItemId, tx) => {
  if (!episodeList || episodeList.length === 0)
    throw new AppError(
      "Incomplete Episode List, Action Aborted",
      404,
      "EPISODES_NOT_FOUND",
    );

  const incomingIds = episodeList.map((e) => e.episodeId);
  const existingWatchedItems = await tx.episodeWatch.findMany({
    where: {
      historyItemId,
      episodeId: { in: incomingIds },
    },
    select: { episodeId: true },
  });

  const existingIds = new Set(existingWatchedItems.map((e) => e.episodeId));
  const newEpisodeList = episodeList.filter(
    (e) => !existingIds.has(e.episodeId),
  );
  return newEpisodeList;
};

const addEpisodesToHistory = async ({
  targetEpisodes,
  historyItemId,
  dateInfo,
  tx,
}) => {
  const mappedTargetEpisodes = targetEpisodes.map((e) =>
    mapTmdbEpisodeToEpisodeWatch(e, historyItemId),
  );

  const unWatchedEpisodes = await findAllUnwatchedEpisodes(
    mappedTargetEpisodes,
    historyItemId,
    tx,
  );

  // if fully watched - rewatch entire series else mark all unwatched episodes as watched
  const watchItems =
    unWatchedEpisodes.length === 0
      ? mappedTargetEpisodes.map((e) => episodesWatchedAtMapping(e, dateInfo))
      : unWatchedEpisodes.map((e) => episodesWatchedAtMapping(e, dateInfo));

  const addedEpisodes = await tx.episodeWatch.createManyAndReturn({
    data: watchItems,
    omit: { createdAt: true, historyItemId: true, stillPath: true },
  });

  return {
    watchItems: sortNewlyAddedEpisodes(addedEpisodes),
    episodesAddedCount: addedEpisodes.length,
  };
};

const shouldUpdateNextUp = ({
  additionType,
  showProgress,
  seasonNumber,
  episodeNumber,
}) => {
  if (!showProgress || additionType === "show") return true;
  if (showProgress.caughtUp && showProgress.nextProgressCheckAt === null)
    return false;
  if (
    showProgress.nextProgressCheckAt &&
    showProgress.nextProgressCheckAt < new Date()
  )
    return true;

  const { nextEpisodeSeasonNumber, nextEpisodeNumber } = showProgress;

  if (additionType === "season" && nextEpisodeSeasonNumber === seasonNumber)
    return true;
  else if (
    additionType === "episode" &&
    nextEpisodeSeasonNumber === seasonNumber &&
    nextEpisodeNumber === episodeNumber
  )
    return true;
  else if (
    additionType === "episodes-through" &&
    (nextEpisodeSeasonNumber < seasonNumber ||
      (nextEpisodeSeasonNumber === seasonNumber &&
        nextEpisodeNumber <= episodeNumber))
  )
    return true;

  return false;
};

const markShowAsCaughtUp = async ({ historyItemId, tx }) => {
  const clearShowProgress = {
    nextEpisodeId: null,
    nextEpisodeSeasonNumber: null,
    nextEpisodeNumber: null,
    nextEpisodeTitle: null,
    nextEpisodeStillPath: null,
    caughtUp: true,
  };

  const showProgress = await tx.showProgress.upsert({
    where: {
      historyItemId,
    },
    update: clearShowProgress,
    create: {
      historyItemId,
      ...clearShowProgress,
    },
    select: showProgessSelect,
  });

  return showProgress;
};

const processAddingEpisodesToHistory = async ({
  episodesList,
  targetEpisodes,
  dateInfo,
  showStatus,
  userId,
  mediaId,
  additionType,
  seasonNumber,
  episodeNumber,
  tx,
}) => {
  if (!targetEpisodes || targetEpisodes.length === 0)
    throw new AppError("No episodes to add", 404, "ADD_EPISODES_ERROR");

  const historyItem = await getOrCreateHistoryItem(userId, mediaId, tx);

  const { watchItems, episodesAddedCount } = await addEpisodesToHistory({
    targetEpisodes,
    historyItemId: historyItem.id,
    dateInfo,
    tx,
  });
  let showProgress;
  if (
    additionType === "show" &&
    targetEpisodes.length === episodesList.length &&
    (showStatus === "ended" || showStatus === "cancelled")
  ) {
    showProgress = await markShowAsCaughtUp({
      historyItemId: historyItem.id,
      tx,
    });
  } else {
    showProgress = await tx.showProgress.findUnique({
      where: { historyItemId: historyItem.id },
      select: showProgessSelect,
    });

    showProgress = shouldUpdateNextUp({
      additionType,
      showProgress,
      seasonNumber,
      episodeNumber,
    })
      ? await updateNextUp({
          historyItemId: historyItem.id,
          showProgress,
          ...(watchItems.length === episodesList.length && { watchItems }),
          episodesList,
          timeZone: dateInfo.timeZone,
          tx,
        })
      : showProgress;
  }

  const removeFromWatchlistInfo = await removeFromWatchlist({
    userId,
    mediaId,
    tx,
  });

  return {
    historyItem,
    watchItems,
    episodesAddedCount,
    showProgress,
    ...removeFromWatchlistInfo,
  };
};

async function addMovieToHistory(userId, tmdbId, dateInfo) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "movie");

  try {
    const results = await prisma.$transaction(async (tx) => {
      const historyItem = await getOrCreateHistoryItem(
        userId,
        mediaItem.id,
        tx,
      );
      let watchedAt = dateInfo.watchedAt;
      if (dateInfo.dateOption === "release") {
        if (!mediaItem.releaseDate) {
          watchedAt = new Date();
        } else {
          watchedAt = getReleasedWatchedAt(
            mediaItem.releaseDate,
            dateInfo.timeZone,
          );
        }
      }
      const watchItem = await tx.watchItem.create({
        data: {
          historyItemId: historyItem.id,
          watchedAt,
        },
        select: {
          id: true,
          watchedAt: true,
        },
      });
      const removeFromWatchlistInfo = await removeFromWatchlist({
        userId,
        mediaId: mediaItem.id,
        tx,
      });
      return {
        historyItem,
        watchItems: [watchItem],
        ...removeFromWatchlistInfo,
      };
    });
    return {
      message: "Successfully added movie to history",
      data: results,
    };
  } catch (error) {
    if (error.code === "P2002")
      throw new AppError(
        "Already marked watched at this time",
        409,
        "WATCH_DATE_CONFLICT",
      );
    throw error;
  }
}

async function addShowToHistory(userId, tmdbId, dateInfo) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const episodesList = showData.seasons?.flatMap((season) => season.episodes);

  if (!episodesList)
    throw new AppError("Could not retrieve episodes", 409, "TMDB_GET_ERROR");

  try {
    const results = await prisma.$transaction(async (tx) =>
      processAddingEpisodesToHistory({
        episodesList,
        targetEpisodes: getAiredEpisodesList({
          episodesList,
          timeZone: dateInfo.timeZone,
        }),
        dateInfo,
        userId,
        mediaId: mediaItem.id,
        showStatus: mediaItem.status,
        additionType: "show",
        tx,
      }),
    );

    return {
      message: "Successfully added show to history",
      data: results,
    };
  } catch (error) {
    errorStatus(error);
  }
}

async function addSeasonToHistory(userId, tmdbId, seasonNumber, dateInfo) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const season = showData.seasons.find(
    (season) => season.seasonNumber === seasonNumber,
  );
  if (!season)
    throw new AppError(
      `Can't fetch selected season, please select season from 1 - ${showData.seasons[showData.seasons.length - 1].seasonNumber}`,
      404,
      "BAD_PARAMS",
    );

  const episodesList = showData.seasons?.flatMap((season) => season.episodes);

  if (!episodesList)
    throw new AppError("Could not retrieve episodes", 409, "TMDB_GET_ERROR");

  try {
    const results = await prisma.$transaction(async (tx) =>
      processAddingEpisodesToHistory({
        episodesList,
        targetEpisodes: getAiredEpisodesList({
          episodesList: episodesList.filter(
            (episode) => episode.seasonNumber === seasonNumber,
          ),
          timeZone: dateInfo.timeZone,
        }),
        dateInfo,
        userId,
        seasonNumber,
        showStatus: mediaItem.status,
        mediaId: mediaItem.id,
        additionType: "season",
        tx,
      }),
    );

    return {
      message: "Successfully added season to history",
      data: results,
    };
  } catch (error) {
    errorStatus(error);
  }
}

async function addEpisodeToHistory(
  userId,
  tmdbId,
  seasonNumber,
  episodeNumber,
  dateInfo,
) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const episodesList = showData.seasons?.flatMap((season) => season.episodes);
  const episodeInfo = getUserSelectedEpisode({
    seasonNumber,
    episodeNumber,
    showData,
  });

  const results = await prisma.$transaction(async (tx) =>
    processAddingEpisodesToHistory({
      episodesList,
      targetEpisodes: getAiredEpisodesList({
        episodesList: episodesList.filter(
          (episode) =>
            episode.seasonNumber === seasonNumber &&
            episode.episodeNumber === episodeNumber,
        ),
        timeZone: dateInfo.timeZone,
      }),
      dateInfo,
      userId,
      mediaId: mediaItem.id,
      showStatus: mediaItem.status,
      additionType: "episode",
      seasonNumber,
      episodeNumber,
      tx,
    }),
  );

  return {
    message: "Successfully added episode to history",
    data: results,
  };
}

async function addEpisodesThroughToHistory(
  userId,
  tmdbId,
  seasonNumber,
  episodeNumber,
  dateInfo,
) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");

  getUserSelectedEpisode({ seasonNumber, episodeNumber, showData });

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const seasons = showData.seasons.filter(
      (season) => season.seasonNumber <= seasonNumber,
    );

    const episodesList = seasons.flatMap((season) =>
      season?.episodes.filter(
        (episode) =>
          season.seasonNumber < seasonNumber ||
          episode.episodeNumber <= episodeNumber,
      ),
    );

    const { watchItems, episodesAddedCount, airedEpisodes } =
      await addEpisodesToHistory({
        episodesList,
        historyItemId: historyItem.id,
        dateInfo,
        tx,
      });

    const showProgress = await updateNextUp(
      historyItem.id,
      airedEpisodes,
      showData.seasons.flatMap((season) => season.episodes),
      tx,
    );
    const removeFromWatchlistInfo = await removeFromWatchlist({
      userId,
      mediaId: mediaItem.id,
      tx,
    });
    return {
      historyItem,
      showProgress,
      watchItems,
      episodesAddedCount,
      ...removeFromWatchlistInfo,
    };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
}

export {
  addMovieToHistory,
  addShowToHistory,
  addEpisodeToHistory,
  addSeasonToHistory,
  addEpisodesThroughToHistory,
};
