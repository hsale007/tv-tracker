function calculateNextEpisode(episodes, watchedEpisodes) {
  const sortedEpisodes = episodes.toSorted(
    (a, b) =>
      a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber,
  );
  const watchedMap = new Set();
  watchedEpisodes.map((e) =>
    watchedMap.add(`${e.seasonNumber}-${e.episodeNumber}`),
  );

  const {
    tmdbId: nextEpisodeId = null,
    seasonNumber: nextEpisodeSeasonNumber = null,
    episodeNumber: nextEpisodeNumber = null,
    title: nextEpisodeTitle = null,
    stillPath: nextEpisodeStillPath = null,
  } = sortedEpisodes.find(
    (e) => !watchedMap.has(`${e.seasonNumber}-${e.episodeNumber}`),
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
  console.log(watchedSeasonNo, watchedEpisodeNo);
  const {
    tmdbId: nextEpisodeId = null,
    seasonNumber: nextEpisodeSeasonNumber = null,
    episodeNumber: nextEpisodeNumber = null,
    title: nextEpisodeTitle = null,
    stillPath: nextEpisodeStillPath = null,
  } = sortedEpisodes.find(
    (e) =>
      e.seasonNumber !== watchedSeasonNo &&
      e.episodeNumber !== watchedEpisodeNo,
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

export { calculateNextEpisode, getNextEpisode, getFirstUnwatchedEpisode };
