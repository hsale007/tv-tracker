function getUniqueWatchedEpisodesCount(watchItems) {
  if (!watchItems) return 0;
  return new Set(watchItems.map((watch) => watch.episodeId)).size;
}
function getEpisodeWatches(watchItems, episodeId) {
  s;
}
function getSeasonWatches(watchItems, seasonNumber) {
  if (!watchItems) return [];
  return watchItems.filter(
    (watchItem) => watchItem.seasonNumber === seasonNumber,
  );
}
function getEpisodeRuntimeMap(episodeList) {
  const episodeRuntimeMap = new Map();

  episodeList?.forEach((episode) =>
    episodeRuntimeMap.set(
      `${episode.seasonNumber}-${episode.episodeNumber}`,
      episode.runtime,
    ),
  );
  return episodeRuntimeMap;
}
export {
  getUniqueWatchedEpisodesCount,
  getEpisodeRuntimeMap,
  getSeasonWatches,
};
