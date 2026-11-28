import { getMediaItem as getMediaItemFromTmdb } from "./tmdbService.js";
import { prisma } from "../lib/prisma.js";
import { getMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import { calculateNextEpisode } from "../utils/historyProgress.js";
import { mediaItemSelect } from "./historyHelpers.js";
import {
  validateHistoryItemOwnership,
  errorStatus,
  getHistoryItemByMedia,
} from "../services/historyServiceHelpers.js";
import { type } from "node:os";

// TODO: PROBABLY MAKE THIS MORE THAN LOCAL HELPER
const shouldUpdateNextEpisode = ({
  showProgress,
  isSeason,
  isEpisode,
  seasonNumber,
  episodeNumber,
}) => {
  const { nextEpisodeNumber, nextEpisodeSeasonNumber } = showProgress || {};

  if (nextEpisodeNumber == null || nextEpisodeSeasonNumber == null) return true;

  if (isSeason && nextEpisodeSeasonNumber >= seasonNumber) return true;

  if (
    isEpisode &&
    (nextEpisodeSeasonNumber > seasonNumber ||
      (nextEpisodeSeasonNumber === seasonNumber &&
        nextEpisodeNumber >= episodeNumber))
  )
    return true;
  return false;
};

const deleteWatchItems = async ({
  historyItemId,
  showProgress,
  seasonNumber,
  episodeNumber,
  tx,
}) => {
  const isSeason = seasonNumber !== undefined && episodeNumber === undefined;
  const isEpisode = seasonNumber !== undefined && episodeNumber !== undefined;

  if (!isSeason && !isEpisode)
    throw new AppError(
      "Record does not exist, nothing was deleted",
      404,
      "NO_MATCHING_RECORD",
    );

  const shouldUpdateShowProgress = shouldUpdateNextEpisode({
    showProgress,
    seasonNumber,
    episodeNumber,
    isSeason,
    isEpisode,
  });

  const firstEpisode = shouldUpdateShowProgress
    ? isSeason
      ? await tx.episodeWatch.findFirst({
          where: { historyItemId, seasonNumber },
          orderBy: { episodeNumber: "asc" },
        })
      : await tx.episodeWatch.findFirst({
          where: { historyItemId, seasonNumber, episodeNumber },
        })
    : null;

  const { count: deletedEpisodesCount } = await tx.episodeWatch.deleteMany({
    where: {
      historyItemId,
      seasonNumber,
      ...(episodeNumber !== undefined && { episodeNumber }),
    },
  });

  if (deletedEpisodesCount === 0)
    throw new AppError(
      "Record does not exist, nothing was deleted",
      404,
      "NO_MATCHING_RECORD",
    );

  const remainingWatch = await tx.episodeWatch.findFirst({
    where: { historyItemId },
    select: { id: true },
  });

  if (!remainingWatch) {
    await tx.historyItem.delete({ where: { id: historyItemId } });

    return {
      historyItemDeleted: true,
      historyItemId: historyItemId,
      showProgress: null,
      deletedEpisodesCount,
    };
  }

  const updatedShowProgress = firstEpisode
    ? await tx.showProgress.update({
        where: { historyItemId },
        data: {
          nextEpisodeId: firstEpisode.episodeId,
          nextEpisodeSeasonNumber: firstEpisode.seasonNumber,
          nextEpisodeNumber: firstEpisode.episodeNumber,
          nextEpisodeTitle: firstEpisode.title,
          nextEpisodeStillPath: firstEpisode.stillPath,
          caughtUp: false,
        },
      })
    : showProgress;

  return {
    deletedEpisodesCount,
    showProgress: updatedShowProgress,
    historyItemDeleted: false,
    historyItemId: historyItemId,
  };
};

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

async function deleteSeasonFromHistory(userId, tmdbId, seasonNumber) {
  console.log({ tmdbId });
  const { historyItem } = await getHistoryItemByMedia({
    userId,
    tmdbId,
    type: "show",
  });

  const results = await prisma.$transaction(async (tx) =>
    deleteWatchItems({ historyItemId: historyItem.id, seasonNumber, tx }),
  );

  return {
    message: "Successfully removed season from history",
    data: results,
  };
}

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

export {
  deleteMediaFromHistory,
  deleteSeasonFromHistory,
  deleteEpisodeFromHistory,
  deleteHistoryItem,
  deleteMovieWatchItem,
  deleteEpisodeWatchItem,
};
