import { format } from "date-fns";

function getUniqueWatchedEpisodesCount(watchItems) {
  if (!watchItems) return 0;
  return new Set(watchItems.map((watch) => watch.episodeId)).size;
}
function getEpisodeWatches(watchItems, episodeId) {
  if (!watchItems) return [];
  return watchItems.filter((watchItem) => watchItem.episodeId === episodeId);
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

function getAiredEpisodes(episodeList) {
  const userDate = format(new Date(), `yyyy-MM-dd`);
  return episodeList.filter((episode) => episode.airDate <= userDate);
}

function getHistoryState({
  isWatched,
  airedEpisodesCount,
  watchedEpisodesCount,
  totalEpisodesCount,
  mediaStatus,
  releaseDate,
}) {
  console.log(mediaStatus, watchedEpisodesCount, totalEpisodesCount);
  const isCompleted =
    (mediaStatus === "completed" || mediaStatus === "ended") &&
    watchedEpisodesCount === totalEpisodesCount;
  const isCaughtUp =
    mediaStatus === "returning" && watchedEpisodesCount === airedEpisodesCount;

  return {
    isCompleted,
    isCaughtUp,
    isWatched,
    isReleased: format(new Date(), `yyyy-MM-dd`) >= releaseDate,
  };
}

export {
  getUniqueWatchedEpisodesCount,
  getEpisodeRuntimeMap,
  getSeasonWatches,
  getAiredEpisodes,
  getEpisodeWatches,
  getHistoryState,
};
