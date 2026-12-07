import { format } from "date-fns";
import { isMediaReleased } from "../../utils/mediaUtils";

function getUniqueWatchedEpisodesSet(watchItems = []) {
  return new Set(watchItems?.map((watch) => watch.episodeId));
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
  showStatus,
  releaseDate,
}) {
  const isCompleted =
    (showStatus === "completed" || showStatus === "ended") &&
    watchedEpisodesCount === totalEpisodesCount;
  const isCaughtUp =
    (showStatus === "returning" || showStatus == null) &&
    watchedEpisodesCount === airedEpisodesCount;

  return {
    isCompleted,
    isCaughtUp,
    isWatched,
    isReleased: isMediaReleased(releaseDate),
  };
}

function getWatchItemsforTarget({ watchItems, target }) {
  if (!target) return [];

  if (target.type === "show") return [];

  if (type.target === "season")
    return watchItems.filter(
      (watchItem) => watchItem.seasonNumber === target.seasonNumber,
    );

  if (type.target === "episode")
    return watchItems.filter(
      (watchItem) =>
        watchItem.seasonNumber === target.seasonNumber &&
        watchItem.episodeNumber === target.episodeNumber,
    );

  return [];
}

export {
  getUniqueWatchedEpisodesSet,
  getEpisodeRuntimeMap,
  getSeasonWatches,
  getAiredEpisodes,
  getEpisodeWatches,
  getHistoryState,
  getWatchItemsforTarget,
};
