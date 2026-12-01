import { prisma } from "../lib/prisma.js";
import { getMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import {
  historyItemSelect,
  mediaItemSelect,
  showProgessSelect,
} from "./historyHelpers.js";
import { getMediaItem as getMediaItemFromTmdb } from "./tmdbService.js";
import {
  calculateNextEpisode,
  getUpdatedShowProgressInfo,
} from "../utils/historyProgress.js";
import { getDateInTimeZone } from "../utils/dateHelper.js";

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
  return historyItem;
};

const getHistoryItemByMedia = async ({ userId, tmdbId, type }) => {
  const mediaItem = await getMediaItem(tmdbId, type);
  if (!mediaItem)
    throw new AppError("Media item not found", 404, "MEDIA_ITEM_NOT_FOUND");
  const historyItem = await prisma.historyItem.findUnique({
    where: {
      userId_mediaId: {
        userId,
        mediaId: mediaItem.id,
      },
    },
    select: {
      id: true,
      media: { select: mediaItemSelect },
      showProgress: { select: showProgessSelect },
    },
  });
  if (!historyItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  return { historyItem, mediaItem };
};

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

const updateNextUp = async ({
  historyItemId,
  watchItems,
  episodesList,
  timeZone,
  tx,
}) => {
  const watchedEpisodes =
    watchItems ??
    (await tx.episodeWatch.findMany({
      where: { historyItemId },
    }));

  const nextEpisode = calculateNextEpisode({ episodesList, watchedEpisodes });
  console.log(nextEpisode);
  const showProgressInfo = getUpdatedShowProgressInfo({
    nextEpisode,
    timeZone,
  });

  return await tx.showProgress.upsert({
    where: { historyItemId },
    create: { historyItemId, ...showProgressInfo },
    update: { ...showProgressInfo },
    select: showProgessSelect,
  });
};

const updateShowProgressIfNeeded = async ({
  historyItemId,
  showProgress,
  tmdbId,
  timeZone,
}) => {
  console.log("checking if we need to update show progress: ", {
    showProgress,
    timeZone,
    userDate: new Date(),
    needToCheck: showProgress.nextProgressCheckAt <= new Date(),
  });
  if (
    !timeZone ||
    !showProgress?.nextProgressCheckAt ||
    showProgress.nextProgressCheckAt > new Date()
  )
    return showProgress;

  const showData = await getMediaItemFromTmdb(tmdbId, "show");
  const episodesList = showData.seasons.flatMap((season) => season.episodes);

  return prisma.$transaction(async (tx) =>
    updateNextUp({ historyItemId, episodesList, timeZone, tx }),
  );
};

export {
  errorStatus,
  getOrCreateHistoryItem,
  getHistoryItemByMedia,
  validateHistoryItemOwnership,
  updateNextUp,
  updateShowProgressIfNeeded,
};
