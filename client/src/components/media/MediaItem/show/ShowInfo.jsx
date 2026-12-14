import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import { getTotalLength } from "../../../../utils/showInfo";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import { useShowHistoryActions } from "../../../../hooks/history/useHistoryActions";
import useListItemToggleHandler from "../../../../hooks/userLists/useToggleUserListItem";

export default function ShowInfo({
  mediaData,
  mediaLibrary,
  historyItemId,
  historyState,
  showProgress,
}) {
  const { nextEpisodeNumber, nextEpisodeSeasonNumber } = showProgress ?? {};

  const historyActions = useShowHistoryActions({
    tmdbId: mediaData.tmdbId,
    title: mediaData.title,
    historyItemId,
    nextEpisodeNumber,
    nextEpisodeSeasonNumber,
  });

  const listActions = useListItemToggleHandler({
    mediaType: "show",
    tmdbId: mediaData.tmdbId,
  });

  const listState = {
    isInWatchlist: mediaLibrary?.watchlist?.isInList ?? false,
    isInFavorites: mediaLibrary?.favorites?.isInList ?? false,
    watchlistId: mediaLibrary?.watchlist?.id,
    favoritesId: mediaLibrary?.favorites?.id,
    areListActionsDisabled:
      mediaLibrary !== null &&
      (!mediaLibrary?.watchlist || !mediaLibrary?.favorites),
  };

  const totalRuntime = getTotalLength(mediaData.seasons);

  const runTimeLabel =
    "Total time to watch the entire series from start to finish";

  const releaseDate = mediaData.releaseDate;
  const creator = mediaData.createdBy.map((creator) => creator.name).join(", ");

  return (
    <MediaInfo>
      <MediaHeaderBlock
        title={mediaData.title}
        releaseDate={releaseDate}
        runtime={{ runtime: totalRuntime, label: runTimeLabel }}
        genres={mediaData.genres}
        ageRating={mediaData.ageRating}
      ></MediaHeaderBlock>
      <MediaAttribution creator={creator} />
      <MediaOverview overview={mediaData.overview} />
      <MediaItemActions
        displayTitle={mediaData.title}
        trailer={mediaData.trailer}
        actionType={"show"}
        historyActions={historyActions}
        historyState={historyState}
        listActions={listActions}
        listState={listState}
      />
    </MediaInfo>
  );
}
