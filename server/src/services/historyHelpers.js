import { AppError } from "../utils/AppError.js";
import {
  getFirstUnwatchedEpisode,
  calculateNextEpisode,
} from "../utils/historyProgress.js";
import { prisma } from "../lib/prisma.js";
import { encodeCursor } from "../utils/cursorHelper.js";
import { watchedAtSchema } from "../schemas/historySchema.js";

const historyItemSelect = {
  id: true,
  userId: true,
};

const mediaItemSelect = {
  type: true,
  tmdbId: true,
  title: true,
  releaseDate: true,
  posterPath: true,
  backdropPath: true,
};

const episodeWatchItemSelect = {
  id: true,
  episodeId: true,
  seasonNumber: true,
  episodeNumber: true,
  title: true,
  stillPath: true,
  watchedAt: true,
};

const watchItemSelect = {
  id: true,
  watchedAt: true,
};

const getEpisodeItem = (episode, historyItemId) => {
  const { tmdbId, seasonNumber, episodeNumber, title, stillPath } = episode;
  if (!tmdbId || !seasonNumber || !episodeNumber)
    throw new AppError("Incomplete Data, Action Aborted", 404, "TMDB_BAD_DATA");
  return {
    historyItemId,
    episodeId: tmdbId,
    seasonNumber: seasonNumber,
    episodeNumber: episodeNumber,
    title,
    stillPath,
  };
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

const updateNextUp = async (historyItem, seasonNo, episodeNo, seasons, tx) => {
  const currShowProgress = await tx.showProgress.findUnique({
    where: { historyItemId: historyItem.id },
    omit: {
      id: true,
      historyItemId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!currShowProgress) {
    const nextEpisode = getFirstUnwatchedEpisode(
      seasons.flatMap((season) => season.episodes),
      seasonNo,
      episodeNo,
    );
    return await prisma.showProgress.create({
      data: {
        historyItemId: historyItem.id,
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

  if (currShowProgress) {
    const { caughtUp, nextEpisodeSeasonNumber, nextEpisodeNumber } =
      currShowProgress;

    if (
      caughtUp ||
      (nextEpisodeSeasonNumber &&
        nextEpisodeNumber &&
        nextEpisodeSeasonNumber !== seasonNo &&
        nextEpisodeNumber !== episodeNo)
    )
      return currShowProgress;
  }
  const watchedEpisodes = await tx.episodeWatch.findMany({
    where: { historyItemId: historyItem.id },
  });

  const nextEpisode = calculateNextEpisode(
    seasons
      .filter((season) => season.seasonNumber >= seasonNo)
      .flatMap((season) => season.episodes),
    watchedEpisodes,
  );
  const updatedShowProgress = await tx.showProgress.update({
    where: { historyItemId: historyItem.id },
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

const getUserSelectedEpisode = (seasonNumber, episodeNumber, showData) => {
  const episodeInfo = showData.seasons
    .find((season) => season.seasonNumber === seasonNumber)
    ?.episodes.find((episode) => episode.episodeNumber === episodeNumber);
  if (!episodeInfo)
    throw new AppError(
      "This episode does not exist, please enter valid input",
      404,
      "EPISODE_NOT_FOUND",
    );
  return episodeInfo;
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

const getRecentlyWatchedCursors = (watchedItems) => {
  let episodeCursor = null;
  let movieCursor = null;
  for (let i = watchedItems.length - 1; i >= 0; i--) {
    const item = watchedItems[i];
    if (item?.media?.type === "show" && episodeCursor === null) {
      episodeCursor = { id: item.id, watchedAt: item.watchedAt };
    }
    if (item?.media?.type === "movie" && movieCursor === null) {
      movieCursor = { id: item.id, watchedAt: item.watchedAt };
    }
    if (episodeCursor && movieCursor) break;
  }
  return encodeCursor({ episodeCursor, movieCursor });
};

const getFinalWatchedDate = (body) => {
  const results = watchedAtSchema.safeParse(body || {});
  if (!results.success)
    throw new AppError(
      "Please enter valid watched date",
      400,
      "INVALID_WATCHED_DATE",
    );
  const watchedAt = results.data.watchedAt
    ? new Date(results.data.watchedAt)
    : new Date();
  if (watchedAt > new Date())
    throw new AppError(
      "Please enter valid watched date, watched date cannot be in the future",
      400,
      "INVALID_WATCHED_DATE",
    );
  return watchedAt;
};

export {
  historyItemSelect,
  mediaItemSelect,
  episodeWatchItemSelect,
  watchItemSelect,
  getEpisodeItem,
  getOrCreateHistoryItem,
  updateNextUp,
  findAllUnwatchedEpisodes,
  getUserSelectedEpisode,
  validateHistoryItemOwnership,
  getRecentlyWatchedCursors,
  getFinalWatchedDate,
};
