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
  };
}

export { calculateNextEpisode };
