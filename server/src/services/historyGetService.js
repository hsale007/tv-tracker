import { getMediaItem as getMediaItemFromTmdb } from "./tmdbService.js";
import { prisma } from "../lib/prisma.js";
import { getMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import {
  historyItemSelect,
  mediaItemSelect,
  episodeWatchItemSelect,
  getRecentlyWatchedCursors,
  watchItemSelect,
  showProgessSelect,
} from "./historyHelpers.js";
import normalizeHistoryItemCards from "../utils/normalizeHistory.js";
import { encodeCursor, validateCursor } from "../utils/cursorHelper.js";
import {
  nextUpCursorSchema,
  recentlyWatchedCursorSchema,
} from "../schemas/cursorSchema.js";
import {
  errorStatus,
  updateShowProgressIfNeeded,
} from "./historyServiceHelpers.js";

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

async function getHistoryItem({ userId, historyItemId, timeZone }) {
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      id: historyItemId,
    },
    select: {
      ...historyItemSelect,
      media: { select: mediaItemSelect },
      showProgress: { select: showProgessSelect },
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

  if (historyItem.media?.type === "show") {
    const showProgress = historyItem.showProgress;

    historyItem.showProgress = await updateShowProgressIfNeeded({
      showProgress,
      historyItemId,
      tmdbId: historyItem.media.tmdbId,
      timeZone,
    });
  }

  // if (historyItem.media?.status == null) {
  //   console.log("need to update media status");
  //   console.log(historyItem.media);
  // }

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
  getMediaStatus,
  getSeasonStatus,
  getEpisodeStatus,
  getEpisodeWatches,
  getSeasonEpisodeWatches,
  getHistory,
  getRecentlyWatched,
  getNextUp,
  getHistoryItem,
  getAllWatchedEpisodes,
};
