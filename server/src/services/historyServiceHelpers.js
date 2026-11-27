import { prisma } from "../lib/prisma.js";
import { getMediaItem } from "./mediaItemService.js";
import { AppError } from "../utils/AppError.js";
import { historyItemSelect, mediaItemSelect } from "./historyHelpers.js";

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

const getHistoryItemByMedia = async ({ tmdbId, type }) => {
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
    select: { id: true, media: { select: mediaItemSelect } },
  });
  if (!historyItem)
    throw new AppError("History item not found", 404, "HISTORY_ITEM_NOT_FOUND");
  return { historyItem, mediaItem };
};

export {
  errorStatus,
  removeFromWatchList,
  getOrCreateHistoryItem,
  getHistoryItemByMedia,
};
