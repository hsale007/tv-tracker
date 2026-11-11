import { AppError } from "../utils/AppError.js";
import { calculateNextEpisode } from "../utils/historyProgress.js";
import { prisma } from "../lib/prisma.js";
import { encodeCursor } from "../utils/cursorHelper.js";
import { watchedAtSchema } from "../schemas/historySchema.js";
import { getReleasedWatchedAt } from "../utils/dateHelper.js";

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
  const { tmdbId, seasonNumber, episodeNumber, title, stillPath, airDate } =
    episode;
  if (!tmdbId || !seasonNumber || !episodeNumber)
    throw new AppError("Incomplete Data, Action Aborted", 404, "TMDB_BAD_DATA");
  return {
    historyItemId,
    episodeId: tmdbId,
    seasonNumber: seasonNumber,
    episodeNumber: episodeNumber,
    title,
    stillPath,
    airDate,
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

const updateNextUp = async (
  historyItemId,
  episodesBeingAdded,
  episodeList,
  tx,
) => {
  console.log(episodesBeingAdded);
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
    console.log(
      firstEpisodeSeasonNumber,
      firstEpisodeNumber,
      lastEpisodeSeasonNumber,
      lastEpisodeNumber,
    );
    const isCurrNextEpisodeBefore =
      nextEpisodeSeasonNumber < firstEpisodeSeasonNumber ||
      (nextEpisodeSeasonNumber === firstEpisodeSeasonNumber &&
        nextEpisodeNumber < firstEpisodeNumber);

    const isCurrNextEpisodeAfter =
      nextEpisodeSeasonNumber > lastEpisodeSeasonNumber ||
      (nextEpisodeSeasonNumber === lastEpisodeSeasonNumber &&
        nextEpisodeNumber > lastEpisodeNumber);

    console.log(isCurrNextEpisodeAfter, isCurrNextEpisodeBefore);

    if (caughtUp || isCurrNextEpisodeBefore || isCurrNextEpisodeAfter) {
      console.log("We already have the correct next up episode no need to");
      return currShowProgress;
    }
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

const getFinalWatchEpisodeList = (episodes, historyItemId) => {
  const today = new Date();
  const episodeList = episodes.map((e) => getEpisodeItem(e, historyItemId));
  return episodeList.filter((e) => new Date(e.airDate) <= today);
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

const getFinalDateInfo = (body) => {
  const results = watchedAtSchema.safeParse(body);
  if (!results.success) {
    const issue = results.error.issues[0];
    if (issue.path[0] === "dateOption")
      throw new AppError(
        "dateOption must be now, release or custom",
        400,
        "INVALID_DATE_OPTION",
      );

    if (issue.path[0] === "watchedAt")
      throw new AppError(
        "Please enter valid watched date",
        400,
        "INVALID_WATCHED_DATE",
      );
    if (issue.path[0] === "timeZone")
      throw new AppError("Please enter valid timzone", 400, "INVALID_TIMEZONE");
  }

  const dateOption = results.data?.dateOption ?? "now";
  let watchedAt;
  if (dateOption === "custom") {
    watchedAt = new Date(results.data.watchedAt);
    if (watchedAt > new Date())
      throw new AppError(
        "Please enter valid watched date, watched date cannot be in the future",
        400,
        "INVALID_WATCHED_DATE",
      );
  }
  if (dateOption === "now") watchedAt = new Date();
  results.data && delete results.data.watchedAt;
  return {
    ...results?.data,
    ...(watchedAt !== undefined ? { watchedAt } : null),
  };
};

const episodeWatchedMapping = (episodeInfo, dateInfo) => {
  const { airDate, ...mappedEpisode } = episodeInfo;
  return {
    ...mappedEpisode,
    ...(dateInfo.dateOption !== "release"
      ? { watchedAt: dateInfo.watchedAt }
      : airDate
        ? { watchedAt: getReleasedWatchedAt(airDate, dateInfo.timeZone) }
        : { watchedAt: new Date() }),
  };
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
  getFinalDateInfo,
  episodeWatchedMapping,
  getFinalWatchEpisodeList,
};
