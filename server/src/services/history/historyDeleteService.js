import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/AppError.js";
import { episodeWatchItemSelect, showProgessSelect } from "./historyHelpers.js";
import {
  validateHistoryItemOwnership,
  getHistoryItemByMedia,
} from "./historyServiceHelpers.js";
import { mediaItemSelect } from "../mediaItemSelectors.js";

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
      isHistoryItemDeleted: true,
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
          nextEpisodeRuntime: firstEpisode.runtime,
          nextProgressCheckAt: null,
          caughtUp: false,
        },
      })
    : showProgress;

  return {
    deletedEpisodesCount,
    showProgress: updatedShowProgress,
    isHistoryItemDeleted: false,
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
  const { historyItem, mediaItem } = await getHistoryItemByMedia({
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
    data: { ...results, mediaItem },
  };
}

async function deleteEpisodeFromHistory(
  userId,
  tmdbId,
  seasonNumber,
  episodeNumber,
) {
  const { historyItem, mediaItem } = await getHistoryItemByMedia({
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
    data: { ...results, mediaItem },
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
    data: {
      deletedWatchItemId: watchItem.id,
      isHistoryItemDeleted: results.watchCount === 1,
      historyItemId: historyItemId,
    },
  };
}

async function deleteEpisodeWatchItem(userId, watchItemId) {
  const episodeWatch = await prisma.episodeWatch.findUnique({
    where: { id: watchItemId },
    select: episodeWatchItemSelect,
  });
  if (!episodeWatch)
    throw new AppError("Watch item not found", 404, "WATCH_ITEM_NOT_FOUND");

  const historyItemId = episodeWatch.historyItemId;

  await validateHistoryItemOwnership(userId, historyItemId);

  const results = await prisma.$transaction(async (tx) => {
    const findFirstDifferentEpisode = await tx.episodeWatch.findFirst({
      where: {
        historyItemId,
        NOT: {
          episodeId: episodeWatch.episodeId,
        },
      },
    });

    const { seasonNumber, episodeNumber } = episodeWatch;

    const findAnotherWatch = await tx.episodeWatch.findFirst({
      where: {
        seasonNumber,
        episodeNumber,
        historyItemId,
        id: { not: watchItemId },
      },
    });

    // no more watches of show remove from history
    if (!findAnotherWatch && !findFirstDifferentEpisode) {
      await tx.historyItem.delete({ where: { id: historyItemId } });
      return { isHistoryItemDeleted: true, historyItemId };
    }

    const showProgress = await tx.showProgress.findUnique({
      where: { historyItemId },
    });

    const needToUpdateShowProgress =
      !findAnotherWatch &&
      shouldUpdateNextEpisode({
        showProgress,
        isEpisode: true,
        seasonNumber: episodeWatch.seasonNumber,
        episodeNumber: episodeWatch.episodeNumber,
      });

    console.log({ needToUpdateShowProgress, findAnotherWatch, watchItemId });

    const updatedShowProgress = needToUpdateShowProgress
      ? await tx.showProgress.update({
          where: { historyItemId },
          data: {
            nextEpisodeId: episodeWatch.episodeId,
            nextEpisodeSeasonNumber: episodeWatch.seasonNumber,
            nextEpisodeNumber: episodeWatch.episodeNumber,
            nextEpisodeTitle: episodeWatch.title,
            nextEpisodeStillPath: episodeWatch.stillPath,
            nextEpisodeRuntime: episodeWatch.runtime,
            nextProgressCheckAt: null,
            caughtUp: false,
          },
          select: {
            ...showProgessSelect,
            historyItem: {
              select: {
                media: { select: mediaItemSelect },
              },
            },
          },
        })
      : showProgress;

    await tx.episodeWatch.delete({ where: { id: watchItemId } });

    console.log({
      findAnotherWatch,
      hasEpisodeBecameUnwatched: findAnotherWatch == null,
    });

    return {
      deletedEpisodesCount: 1,
      showProgress: updatedShowProgress,
      hasEpisodeBecameUnwatched: findAnotherWatch == null,
      ...(needToUpdateShowProgress && {
        mediaItem: updatedShowProgress.historyItem.media,
      }),
      historyItemId,
      needToUpdateShowProgress,
    };
  });

  return {
    message: "Successfully deleted watch item",
    data: results,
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
