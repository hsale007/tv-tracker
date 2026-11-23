function getUniqueWatchedEpisodesCount(watchItems) {
  return new Set(watchItems.map((watch) => watch.episodeId)).size;
}
function getEpisodeWatches(watchItems, episodeId) {}
function getSeasonWatches(watchItems, seasonNumber) {}

export { getUniqueWatchedEpisodesCount };
