function calculateNextEpisode(episodes, watchedEpisodes) {
  const sortedEpisodes = episodes.toSorted(
    (a, b) =>
      a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber,
  );
  const watchedMap = new Set();
  watchedEpisodes.map((e) =>
    watchedMap.add(`${e.seasonNumber}-${e.episodeNumber}`),
  );

  return sortedEpisodes.find(
    (e) => !watchedMap.has(`${e.seasonNumber}-${e.episodeNumber}`),
  );
}

export { calculateNextEpisode };
