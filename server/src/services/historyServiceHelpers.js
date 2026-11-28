import { prisma } from "../lib/prisma.js";
import { getMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import {
  historyItemSelect,
  mediaItemSelect,
  showProgessSelect,
} from "./historyHelpers.js";
import { calculateNextEpisode } from "../utils/historyProgress.js";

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

const getHistoryItemByMedia = async ({ userId, tmdbId, type }) => {
  console.log(tmdbId, type);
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

const updateNextUp = async (
  historyItemId,
  episodesBeingAdded,
  episodeList,
  tx,
) => {
  const currShowProgress = await tx.showProgress.findUnique({
    where: { historyItemId },
    omit: {
      id: true,
      historyItemId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!currShowProgress) {
    const nextEpisode = calculateNextEpisode(episodeList, episodesBeingAdded);
    return await prisma.showProgress.create({
      data: {
        historyItemId,
        ...nextEpisode,
      },
      omit: {
        id: true,
        historyItemId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  //check if showProgress is in need of an update
  if (currShowProgress && episodesBeingAdded.length > 0) {
    const { caughtUp, nextEpisodeSeasonNumber, nextEpisodeNumber } =
      currShowProgress;
    const {
      seasonNumber: firstEpisodeSeasonNumber,
      episodeNumber: firstEpisodeNumber,
    } = episodesBeingAdded[0];

    const {
      seasonNumber: lastEpisodeSeasonNumber,
      episodeNumber: lastEpisodeNumber,
    } = episodesBeingAdded[episodesBeingAdded.length - 1];

    const isCurrNextEpisodeBefore =
      nextEpisodeSeasonNumber < firstEpisodeSeasonNumber ||
      (nextEpisodeSeasonNumber === firstEpisodeSeasonNumber &&
        nextEpisodeNumber < firstEpisodeNumber);

    const isCurrNextEpisodeAfter =
      nextEpisodeSeasonNumber > lastEpisodeSeasonNumber ||
      (nextEpisodeSeasonNumber === lastEpisodeSeasonNumber &&
        nextEpisodeNumber > lastEpisodeNumber);

    if (caughtUp || isCurrNextEpisodeBefore || isCurrNextEpisodeAfter)
      return currShowProgress;
  }

  const watchedEpisodes = await tx.episodeWatch.findMany({
    where: { historyItemId },
  });

  const nextEpisode = calculateNextEpisode(episodeList, watchedEpisodes);
  const updatedShowProgress = await tx.showProgress.update({
    where: { historyItemId },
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

export {
  errorStatus,
  removeFromWatchList,
  getOrCreateHistoryItem,
  getHistoryItemByMedia,
  updateNextUp,
  validateHistoryItemOwnership,
  findAllUnwatchedEpisodes,
};
