import { convertAirDateByTimeZone, getDateInTimeZone } from "./dateHelper.js";

function calculateNextEpisode({ episodesList, watchedEpisodes }) {
  const sortedEpisodes = episodesList.toSorted(
    (a, b) =>
      a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber,
  );
  const watchedMap = new Set();
  watchedEpisodes.map((e) =>
    watchedMap.add(`${e.seasonNumber}-${e.episodeNumber}`),
  );

  const nextUpEpisode = sortedEpisodes.find(
    (e) => !watchedMap.has(`${e.seasonNumber}-${e.episodeNumber}`),
  );

  return nextUpEpisode;
}

function getUpdatedShowProgressInfo({ nextEpisode, timeZone }) {
  const userDate = getDateInTimeZone(timeZone);

  if (!nextEpisode || nextEpisode.airDate > userDate)
    return {
      nextEpisodeId: null,
      nextEpisodeSeasonNumber: null,
      nextEpisodeNumber: null,
      nextEpisodeTitle: null,
      nextEpisodeStillPath: null,
      nextEpisodeRuntime: null,
      caughtUp: true,
      nextProgressCheckAt: nextEpisode
        ? new Date(convertAirDateByTimeZone(nextEpisode.airDate, timeZone))
        : new Date(Date.now() + 1000 * 60 * 60 * 24),
    };

  return {
    nextEpisodeId: nextEpisode.tmdbId,
    nextEpisodeSeasonNumber: nextEpisode.seasonNumber,
    nextEpisodeNumber: nextEpisode.episodeNumber,
    nextEpisodeTitle: nextEpisode.title,
    nextEpisodeStillPath: nextEpisode.stillPath,
    nextEpisodeRuntime: nextEpisode.runtime,
    caughtUp: false,
    nextProgressCheckAt: null,
  };
}

function getNextEpisode(episodes, watchedSeasonNo, watchedEpisodeNo) {
  const sortedEpisodes = episodes.toSorted(
    (a, b) =>
      a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber,
  );
  const {
    tmdbId: nextEpisodeId = null,
    seasonNumber: nextEpisodeSeasonNumber = null,
    episodeNumber: nextEpisodeNumber = null,
    title: nextEpisodeTitle = null,
    stillPath: nextEpisodeStillPath = null,
  } = sortedEpisodes.find(
    (e) =>
      e.seasonNumber > watchedSeasonNo || e.episodeNumber > watchedEpisodeNo,
  ) || {};

  return {
    nextEpisodeId,
    nextEpisodeSeasonNumber,
    nextEpisodeNumber,
    nextEpisodeTitle,
    nextEpisodeStillPath,
    caughtUp: nextEpisodeId === null,
  };
}

function getFirstUnwatchedEpisode(episodes, watchedSeasonNo, watchedEpisodeNo) {
  const sortedEpisodes = episodes.toSorted(
    (a, b) =>
      a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber,
  );
  const {
    tmdbId: nextEpisodeId = null,
    seasonNumber: nextEpisodeSeasonNumber = null,
    episodeNumber: nextEpisodeNumber = null,
    title: nextEpisodeTitle = null,
    stillPath: nextEpisodeStillPath = null,
  } = sortedEpisodes.find(
    (e) =>
      !(
        e.seasonNumber === watchedSeasonNo &&
        e.episodeNumber === watchedEpisodeNo
      ),
  ) || {};

  return {
    nextEpisodeId,
    nextEpisodeSeasonNumber,
    nextEpisodeNumber,
    nextEpisodeTitle,
    nextEpisodeStillPath,
    caughtUp: nextEpisodeId === null,
  };
}

export {
  calculateNextEpisode,
  getNextEpisode,
  getFirstUnwatchedEpisode,
  getUpdatedShowProgressInfo,
};
