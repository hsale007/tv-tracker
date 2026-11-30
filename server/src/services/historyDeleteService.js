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

// TODO: PROBABLY MAKE THIS MORE THAN LOCAL HELPER
const shouldUpdateNextEpisode = ({
  showProgress,
  isSeason,
  isEpisode,
  seasonNumber,
  episodeNumber,
}) => {
  const { nextEpisodeNumber, nextEpisodeSeasonNumber } = showProgress || {};
  console.log({
    nextEpisodeNumber,
    nextEpisodeSeasonNumber,
    seasonNumber,
    episodeNumber,
  });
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
  console.log({ shouldUpdateNextEpisode });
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

  console.log({ deletedEpisodesCount });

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
  const { historyItem } = await getHistoryItemByMedia({
    userId,
    tmdbId,
    type,
  });
  try {
    await prisma.historyItem.delete({
      where: { id: historyItem.id },
      select: {
        id: true,
        media: { select: mediaItemSelect },
      },
    });
    return {
      message: "Successfully removed media from history",
      data: { historyItemId: historyItem.id },
    };
  } catch (error) {
    if (error?.code === "P2025") {
      throw new AppError(
        "Record does not exist, nothing was deleted",
        404,
        "NO_MATCHING_RECORD",
      );
    }
    throw error;
  }
}

async function deleteSeasonFromHistory(userId, tmdbId, seasonNumber) {
  const { historyItem } = await getHistoryItemByMedia({
    userId,
    tmdbId,
    type: "show",
  });

  const results = await prisma.$transaction(async (tx) =>
    deleteWatchItems({
      historyItemId: historyItem.id,
      showProgress: historyItem.showProgress,
      seasonNumber,
      tx,
    }),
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
  episodeNumber,
) {
  const { historyItem } = await getHistoryItemByMedia({
    userId,
    tmdbId,
    type: "show",
  });

  const results = await prisma.$transaction(async (tx) =>
    deleteWatchItems({
      historyItemId: historyItem.id,
      showProgress: historyItem.showProgress,
      seasonNumber,
      episodeNumber,
      tx,
    }),
  );

  return {
    message: "Successfully removed episode from history",
    data: results,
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
