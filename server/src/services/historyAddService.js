import { getMediaItem as getMediaItemFromTmdb } from "./tmdbService.js";
import { prisma } from "../lib/prisma.js";
import { getOrCreateMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import {
  mapTmdbEpisodeToEpisodeWatch,
  getUserSelectedEpisode,
  episodesWatchedAtMapping,
  getAiredEpisodesList,
} from "./historyHelpers.js";
import {
  updateNextUp,
  findAllUnwatchedEpisodes,
  errorStatus,
  getOrCreateHistoryItem,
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

const addEpisodesToHistory = async ({
  episodesList,
  historyItemId,
  dateInfo,
  tx,
}) => {
  const airedEpisodes = getAiredEpisodesList({
    episodesList,
    historyItemId,
    timeZone: dateInfo.timeZone,
  });

  const unWatchedEpisodes = await findAllUnwatchedEpisodes(
    airedEpisodes,
    historyItemId,
    tx,
  );

  // if fully watched - rewatch entire series else mark all unwatched episodes as watched
  const watchItems =
    unWatchedEpisodes.length === 0
      ? airedEpisodes.map((e) => episodesWatchedAtMapping(e, dateInfo))
      : unWatchedEpisodes.map((e) => episodesWatchedAtMapping(e, dateInfo));

  const addedEpisodes = await tx.episodeWatch.createManyAndReturn({
    data: watchItems,
    omit: { createdAt: true, historyItemId: true, stillPath: true },
  });

  return {
    watchItems: sortNewlyAddedEpisodes(addedEpisodes),
    episodesAddedCount: addedEpisodes.length,
    airedEpisodes,
  };
};

const removeFromWatchList = async (userId, mediaId, tx) => {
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
      const removeFromWatchlistInfo = await removeFromWatchList(
        userId,
        mediaItem.id,
        tx,
      );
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

  try {
    const results = await prisma.$transaction(async (tx) => {
      const historyItem = await getOrCreateHistoryItem(
        userId,
        mediaItem.id,
        tx,
      );

      const { watchItems, episodesAddedCount } = await addEpisodesToHistory({
        episodesList: showData.seasons.flatMap((season) => season.episodes),
        historyItemId: historyItem.id,
        dateInfo,
        tx,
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
      const removeFromWatchlistInfo = await removeFromWatchList(
        userId,
        mediaItem.id,
        tx,
      );
      return {
        historyItem,
        showProgress,
        episodesAddedCount,
        watchItems,
        ...removeFromWatchlistInfo,
      };
    });

    return {
      message: "Successfully added show to history",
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
  const episodeInfo = getUserSelectedEpisode({
    seasonNumber,
    episodeNumber,
    showData,
  });

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const watchItem = await tx.episodeWatch.create({
      data: {
        historyItemId: historyItem.id,
        ...episodesWatchedAtMapping(
          mapTmdbEpisodeToEpisodeWatch(episodeInfo, historyItem.id),
          dateInfo,
        ),
      },
      omit: {
        historyItemId: true,
        createdAt: true,
      },
    });
    const showProgress = await updateNextUp(
      historyItem.id,
      [episodeInfo],
      showData.seasons.flatMap((season) => season.episodes),
      tx,
    );
    const removeFromWatchlistInfo = await removeFromWatchList(
      userId,
      mediaItem.id,
      tx,
    );
    return {
      historyItem,
      watchItems: [watchItem],
      showProgress,
      ...removeFromWatchlistInfo,
    };
  });
  return {
    message: "Successfully added episode to history",
    data: results,
  };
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
  try {
    const results = await prisma.$transaction(async (tx) => {
      let historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);

      const { watchItems, episodesAddedCount, airedEpisodes } =
        await addEpisodesToHistory({
          episodesList: season.episodes,
          historyItemId: historyItem.id,
          dateInfo,
          tx,
        });

      const showProgress = await updateNextUp(
        historyItem.id,
        airedEpisodes,
        showData.seasons
          .filter((season) => season.seasonNumber !== seasonNumber)
          .flatMap((season) => season.episodes),
        tx,
      );

      const removeFromWatchlistInfo = await removeFromWatchList(
        userId,
        mediaItem.id,
        tx,
      );

      return {
        historyItem,
        showProgress,
        episodesAddedCount,
        watchItems,
        ...removeFromWatchlistInfo,
      };
    });

    return {
      message: "Successfully added season to history",
      data: results,
    };
  } catch (error) {
    errorStatus(error);
  }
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
    const removeFromWatchlistInfo = await removeFromWatchList(
      userId,
      mediaItem.id,
      tx,
    );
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
