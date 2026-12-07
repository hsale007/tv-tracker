import EpisodeHistoryAction from "./EpisodeHistoryAction";
import RecentlyWatchedMovieActions from "./RecentlyWatchedMovieActions";

export default function RecentlyWatchedHistoryActions({ item, historyItemId }) {
  const type = item.media.type;

  return type === "movie" ? (
    <RecentlyWatchedMovieActions item={item} historyItemId={historyItemId} />
  ) : (
    <EpisodeHistoryAction
      includeWatchedUntilHere={false}
      tmdbId={item.media.tmdbId}
      episodeItem={{
        tmdbId: item.episodeId,
        seasonNumber: item.seasonNumber,
        episodeNumber: item.episodeNumber,
        title: item.episodeTitle,
        airDate: item.airDate,
        watchId: item.id,
      }}
      historyState={{
        isWatched: true,
        isReleased: true,
        isSingleWatch: true,
      }}
      historyItemId={historyItemId}
    />
  );
}
