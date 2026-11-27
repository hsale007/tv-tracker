import { getMediaItem as getMediaItemFromTmdb } from "./tmdbService.js";
import { prisma } from "../lib/prisma.js";
import { getOrCreateMediaItem, getMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import { calculateNextEpisode } from "../utils/historyProgress.js";
import {
  historyItemSelect,
  mediaItemSelect,
  episodeWatchItemSelect,
  getEpisodeItem,
  updateNextUp,
  findAllUnwatchedEpisodes,
  getUserSelectedEpisode,
  validateHistoryItemOwnership,
  getRecentlyWatchedCursors,
  watchItemSelect,
  episodeWatchedMapping,
  getAiredEpisodesList,
} from "./historyHelpers.js";
import normalizeHistoryItemCards from "../utils/normalizeHistory.js";
import { encodeCursor, validateCursor } from "../utils/cursorHelper.js";
import {
  nextUpCursorSchema,
  recentlyWatchedCursorSchema,
} from "../schemas/cursorSchema.js";
import { getReleasedWatchedAt } from "../utils/dateHelper.js";

const errorStatus = (error) => {
  switch (error.code) {
    case "P2002":
      throw new AppError(
        "Already marked watched at this time",
        409,
        "WATCH_DATE_CONFLICT",
      );
  }
  throw error;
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
  const airedEpisodes = getAiredEpisodesList(
    episodesList,
    historyItemId,
    dateInfo.timeZone,
  );

  const unWatchedEpisodes = await findAllUnwatchedEpisodes(
    airedEpisodes,
    historyItemId,
    tx,
  );

  // if fully watched - rewatch entire series else mark all unwatched episodes as watched
  const watchItems =
    unWatchedEpisodes.length === 0
      ? airedEpisodes.map((e) => episodeWatchedMapping(e, dateInfo))
      : unWatchedEpisodes.map((e) => episodeWatchedMapping(e, dateInfo));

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

      return {
        historyItem,
        watchItems: [watchItem],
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

      return {
        historyItem,
        updatedShowProgress: showProgress,
        episodesAddedCount,
        watchItems,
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
  const episodeInfo = getUserSelectedEpisode(
    seasonNumber,
    episodeNumber,
    showData,
  );

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const watchItem = await tx.episodeWatch.create({
      data: {
        historyItemId: historyItem.id,
        ...episodeWatchedMapping(
          getEpisodeItem(episodeInfo, historyItem.id),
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
    return {
      historyItem,
      watchItems: [watchItem],
      showProgress,
    };
  });
  console.log(results);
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

      const updatedShowProgress = await updateNextUp(
        historyItem.id,
        airedEpisodes,
        showData.seasons
          .filter((season) => season.seasonNumber !== seasonNumber)
          .flatMap((season) => season.episodes),
        tx,
      );
      return {
        historyItem,
        updatedShowProgress,
        episodesAddedCount,
        watchItems,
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
  seasonNo,
  episodeNo,
  dateInfo,
) {
  const mediaItem = await getOrCreateMediaItem(tmdbId, "show");
  const showData = await getMediaItemFromTmdb(tmdbId, "show");

  getUserSelectedEpisode(seasonNo, episodeNo, showData);

  const results = await prisma.$transaction(async (tx) => {
    const historyItem = await getOrCreateHistoryItem(userId, mediaItem.id, tx);
    const seasons = showData.seasons.filter(
      ({ seasonNumber }) => seasonNumber <= seasonNo,
    );

    const episodeList = seasons.flatMap((season) =>
      season?.episodes
        .filter(
          (episode) =>
            season.seasonNumber < seasonNo ||
            episode.episodeNumber <= episodeNo,
        )
        .map((episode) => {
          return getEpisodeItem(episode, historyItem.id);
        }),
    );

    const unwatchedEpisodes = await findAllUnwatchedEpisodes(
      episodeList,
      historyItem.id,
      tx,
    );
    const { count: episodesAddedCount } = await tx.episodeWatch.createMany({
      data: unwatchedEpisodes.map((e) => episodeWatchedMapping(e, dateInfo)),
    });
    if (unwatchedEpisodes.length !== episodesAddedCount)
      throw new AppError(
        "Could not add all episodes as watched",
        500,
        "INTERNAL_SERVER_ERROR",
      );
    const showProgress = await updateNextUp(
      historyItem.id,
      unwatchedEpisodes,
      showData.seasons.flatMap((season) => season.episodes),
      tx,
    );
    return {
      historyItem: { ...historyItem, showProgress },
      addedEpisodes: unwatchedEpisodes.map((item) => item.episodeId),
      episodesAddedCount,
    };
  });

  return {
    message: "Successfully added media item to history",
    data: results,
  };
}

async function getEpisodeWatches(userId, episodeId) {
  const watchItems = await prisma.episodeWatch.findMany({
    where: { episodeId, historyItem: { userId } },
    omit: {
      createdAt: true,
      historyItemId: true,
    },
    orderBy: {
      watchedAt: "desc",
    },
  });

  return {
    message: "Success retrived all watches for episode",
    data: { watchItems },
  };
}

async function getSeasonEpisodeWatches(userId, seasonNumber) {
  const watchItems = await prisma.episodeWatch.findMany({
    where: {
      seasonNumber,
      historyItem: {
        userId,
      },
    },
    omit: {
      createdAt: true,
      historyItemId: true,
    },
    orderBy: [{ watchedAt: "desc" }, { id: "desc" }],
  });
  return {
    message: "Success retrived all episode watches for this season",
    data: { watchItems },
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
    include: { showProgress: true, media: { select: mediaItemSelect } },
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
  const message = "Successfully retrieved history status of season";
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
  const message = "Successfully retrieved history status of episode";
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
        id: true,
        media: { select: mediaItemSelect },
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

// TODO: REFACTOR THIS TO DELETE EPISODE/SEASON
async function deleteEpisodeFromHistory(
  userId,
  tmdbId,
  seasonNumber,
  epsisodeNumber,
) {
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
    select: { id: true, media: { select: mediaItemSelect } },
  });
  const results = await prisma.$transaction(async (tx) => {
    const deletedEpisodesIds = await tx.episodeWatch.findMany({
      where: {
        historyItemId: historyItem.id,
        seasonNumber,
        ...(epsisodeNumber !== undefined && { episodeNumber: epsisodeNumber }),
      },
      select: { id: true, episodeId: true },
    });
    if (deletedEpisodesIds.count === 0)
      throw new AppError(
        "Record does not exist, nothing was deleted",
        404,
        "NO_MATCHING_RECORD",
      );

    await tx.episodeWatch.deleteMany({
      where: { id: { in: deletedEpisodesIds.map((item) => item.id) } },
    });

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
    });
    return {
      deletedEpisodesIds,
      watchedEpisodes: watchedEpisodes,
      historyItem,
      updatedShowProgress: showProgress,
    };
  });

  return {
    message:
      epsisodeNumber !== undefined
        ? "Successfully removed episode from history"
        : "Successfully removed season from history",
    data: {
      deletedEpisodes: results.deletedEpisodesIds,
      historyItem: results.historyItem,
      updatedShowProgress: results.updatedShowProgress,
      historyItemDeleted: results.watchedEpisodes.length === 0,
    },
  };
}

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

  const results = await prisma.$transaction(async (tx) => {
    const watchCount = await tx.watchItem.count({
      where: { historyItemId },
    });
    if (watchCount === 1)
      await tx.historyItem.delete({ where: { id: historyItemId } });
    else await tx.watchItem.delete({ where: { id: watchItemId } });

    return { watchCount };
  });

  return {
    message: "Successfully deleted watch item",
    data: { watchItem, historyItemDeleted: results.watchCount === 1 },
  };
}

async function deleteEpisodeWatchItem(userId, watchItemId) {
  const episodeWatch = await prisma.episodeWatch.findUnique({
    where: { id: watchItemId },
  });
  if (!episodeWatch)
    throw new AppError("Watch item not found", 404, "WATCH_ITEM_NOT_FOUND");
  const historyItemId = episodeWatch.historyItemId;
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

  const results = await prisma.$transaction(async (tx) => {
    const episodeWatchCount = await tx.episodeWatch.count({
      where: { historyItemId },
    });
    if (episodeWatchCount === 1) {
      await tx.historyItem.delete({ where: { id: historyItemId } });
      return;
    }

    const sameEpisodeWatchCount = await tx.episodeWatch.count({
      where: { episodeId: episodeWatch.episodeId },
    });
    const showProgress = historyItem.showProgress;
    let updatedShowProgress = null;
    if (sameEpisodeWatchCount === 1) {
      const needsNewNextUp =
        showProgress.caughtUp ||
        showProgress.nextEpisodeSeasonNumber > episodeWatch.seasonNumber ||
        (showProgress.nextEpisodeSeasonNumber === episodeWatch.seasonNumber &&
          showProgress.nextEpisodeNumber > episodeWatch.episodeNumber);
      if (needsNewNextUp) {
        const nextEpisode = {
          nextEpisodeId: episodeWatch.episodeId,
          nextEpisodeTitle: episodeWatch.title,
          nextEpisodeSeasonNumber: episodeWatch.seasonNumber,
          nextEpisodeNumber: episodeWatch.episodeNumber,
          nextEpisodeStillPath: episodeWatch.stillPath,
          caughtUp: false,
        };
        updatedShowProgress = await tx.showProgress.update({
          where: { id: showProgress.id },
          data: {
            ...nextEpisode,
          },
        });
      }
    }
    await tx.episodeWatch.delete({ where: { id: watchItemId } });
    return { episodeWatchCount, updatedShowProgress, sameEpisodeWatchCount };
  });

  return {
    message: "Successfully deleted watch item",
    data: {
      episodeWatch,
      historyItemDeleted: results.episodeWatchCount === 1,
      episodeBecameUnwatched: results.sameEpisodeWatchCount === 1,
      updatedShowProgress: results.updatedShowProgress,
    },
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
      showProgress: {
        select: {
          caughtUp: true,
        },
      },
    },
  });
  return {
    message: "Succesfully retrieved history items.",
    data: { historyItems },
  };
}

async function getNextUp(userId, cursor) {
  const ITEM_LIMIT = 24;
  const userCursor = cursor ? validateCursor(cursor, nextUpCursorSchema) : null;
  const [nextUpItems, nextUpItemsCount] = await Promise.all([
    prisma.showProgress.findMany({
      where: {
        historyItem: {
          userId,
        },
        nextEpisodeId: { not: null },
        caughtUp: false,
        ...(userCursor !== null && {
          OR: [
            { updatedAt: { lt: userCursor.updatedAt } },
            { updatedAt: userCursor.updatedAt, id: { lt: userCursor.id } },
          ],
        }),
      },
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        nextEpisodeId: true,
        nextEpisodeTitle: true,
        nextEpisodeSeasonNumber: true,
        nextEpisodeNumber: true,
        nextEpisodeStillPath: true,
        historyItem: {
          select: {
            media: {
              select: {
                ...mediaItemSelect,
              },
            },
          },
        },
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: ITEM_LIMIT + 1,
    }),
    prisma.showProgress.count({
      where: {
        historyItem: {
          userId,
        },
        caughtUp: false,
        nextEpisodeId: { not: null },
      },
    }),
  ]);

  return {
    message: "Successfully retrieved next up items",
    data: {
      nextUpItems: normalizeHistoryItemCards(nextUpItems),
      totalItems: nextUpItemsCount,
      totalPages: Math.ceil(nextUpItemsCount / ITEM_LIMIT),
      itemCount: nextUpItems.length,
      pageSize: ITEM_LIMIT,
      hasMore: nextUpItems.length > ITEM_LIMIT,
      nextCursor:
        nextUpItems.length > ITEM_LIMIT
          ? encodeCursor({
              id: nextUpItems.at(-2).id,
              updatedAt: nextUpItems.at(-2).updatedAt,
            })
          : null,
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
      media: { select: mediaItemSelect },
      showProgress: true,
      watchItems: {
        select: { id: true, watchedAt: true },
        orderBy: [{ watchedAt: "desc" }, { id: "desc" }],
      },
      episodeHistory: {
        omit: { createdAt: true, historyItemId: true, stillPath: true },
        orderBy: [{ watchedAt: "desc" }, { id: "desc" }],
      },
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
  return {
    message: "Successfully retrieved history item",
    data: {
      historyItem: {
        ...historyItem,
        watchItems:
          historyItem.watchItems.length === 0
            ? historyItem.episodeHistory
            : historyItem.watchItems,
      },
    },
  };
}

async function getAllWatchedEpisodes(userId, historyItemId) {
  const historyItem = await prisma.historyItem.findUnique({
    where: { id: historyItemId },
  });
  if (!historyItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  if (historyItem.userId !== userId)
    throw new AppError(
      "You do not have permission to modify this item",
      403,
      "FORBIDDEN",
    );

  const watchedEpisodes = await prisma.episodeWatch.findMany({
    where: { historyItemId },
    distinct: ["episodeId"],
    select: { episodeId: true },
  });

  return {
    message: "Successfully retrieved history item",
    data: {
      watchedEpisodes: watchedEpisodes.map((e) => e.episodeId),
    },
  };
}

async function getRecentlyWatched(userId, cursor = null) {
  const ITEM_LIMIT = 24;

  const userCursor = cursor
    ? validateCursor(cursor, recentlyWatchedCursorSchema)
    : null;
  const [
    watchItems,
    episodeWatchItems,
    watchItemsCount,
    episodeWatchItemsCount,
  ] = await Promise.all([
    userCursor !== null && !userCursor?.movieCursor
      ? []
      : prisma.watchItem.findMany({
          where: {
            historyItem: {
              userId,
            },
            ...(userCursor?.movieCursor && {
              OR: [
                { watchedAt: { lt: userCursor.movieCursor.watchedAt } },
                {
                  watchedAt: userCursor.movieCursor.watchedAt,
                  id: { lt: userCursor.movieCursor.id },
                },
              ],
            }),
          },
          select: {
            ...watchItemSelect,
            historyItem: {
              select: { media: { select: { ...mediaItemSelect } } },
            },
          },
          take: ITEM_LIMIT + 1,
          orderBy: [{ watchedAt: "desc" }, { id: "desc" }],
        }),
    userCursor !== null && !userCursor?.episodeCursor
      ? []
      : prisma.episodeWatch.findMany({
          where: {
            historyItem: {
              userId,
            },
            ...(userCursor?.episodeCursor && {
              OR: [
                { watchedAt: { lt: userCursor.episodeCursor.watchedAt } },
                {
                  watchedAt: userCursor.episodeCursor.watchedAt,
                  id: { lt: userCursor.episodeCursor.id },
                },
              ],
            }),
          },
          select: {
            ...episodeWatchItemSelect,
            historyItem: {
              select: { media: { select: { ...mediaItemSelect } } },
            },
          },
          take: ITEM_LIMIT + 1,
          orderBy: [{ watchedAt: "desc" }, { id: "desc" }],
        }),
    prisma.watchItem.count({ where: { historyItem: { userId } } }),
    prisma.episodeWatch.count({ where: { historyItem: { userId } } }),
  ]);
  const recentlyWatchedItems = [
    ...normalizeHistoryItemCards(watchItems),
    ...normalizeHistoryItemCards(episodeWatchItems),
  ]
    .sort(
      (a, b) => new Date(b.watchedAt) - new Date(a.watchedAt) + (b.id - a.id),
    )
    .slice(0, ITEM_LIMIT);

  const hasMore = watchItems.length + episodeWatchItems.length > ITEM_LIMIT;
  const nextCursor = hasMore
    ? getRecentlyWatchedCursors(recentlyWatchedItems)
    : null;

  return {
    message: "Successfully retrieved recently watched items",
    data: {
      recentlyWatchedItems,
      totalItems: watchItemsCount + episodeWatchItemsCount,
      totalPages: Math.ceil(
        watchItemsCount + episodeWatchItemsCount / ITEM_LIMIT,
      ),
      itemCount: recentlyWatchedItems.length,
      pageSize: ITEM_LIMIT,
      hasMore,
      nextCursor,
    },
  };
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
  getEpisodeWatches,
  getSeasonEpisodeWatches,
  deleteMediaFromHistory,
  deleteEpisodeFromHistory,
  deleteHistoryItem,
  deleteMovieWatchItem,
  deleteEpisodeWatchItem,
  getHistory,
  getRecentlyWatched,
  getNextUp,
  getHistoryItem,
  getAllWatchedEpisodes,
};
