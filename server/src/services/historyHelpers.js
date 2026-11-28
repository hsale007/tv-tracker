import { AppError } from "../utils/AppError.js";
import { calculateNextEpisode } from "../utils/historyProgress.js";
import { prisma } from "../lib/prisma.js";
import { encodeCursor } from "../utils/cursorHelper.js";
import { watchedAtSchema } from "../schemas/historySchema.js";
import {
  getDateInTimeZone,
  getReleasedWatchedAt,
} from "../utils/dateHelper.js";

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
  status: true,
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

const showProgessSelect = {
  nextEpisodeId: true,
  nextEpisodeTitle: true,
  nextEpisodeSeasonNumber: true,
  nextEpisodeNumber: true,
  nextEpisodeStillPath: true,
  caughtUp: true,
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

const getAiredEpisodesList = (episodes, historyItemId, timeZone) => {
  const userDate = getDateInTimeZone(timeZone);
  console.log(userDate);
  const episodeList = episodes.map((e) => getEpisodeItem(e, historyItemId));
  console.log(episodeList);
  return episodeList.filter((e) => e.airDate <= userDate);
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
  showProgessSelect,
  getEpisodeItem,
  getUserSelectedEpisode,
  getRecentlyWatchedCursors,
  getFinalDateInfo,
  episodeWatchedMapping,
  getAiredEpisodesList,
};
