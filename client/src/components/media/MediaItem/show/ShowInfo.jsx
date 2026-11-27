import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import { getTotalLength } from "../../../../utils/showInfo";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import { useShowHistoryActions } from "../../../../hooks/useHistoryActions";
import useListItemToggleHandler from "../../../../hooks/useToggleUserListItem";

export default function ShowInfo({
  mediaData,
  mediaLists,
  setHistorySidebarTarget,
  historyItemId,
  historyState,
  showProgress,
}) {
  console.log(showProgress);
  const { nextEpisodeNumber, nextEpisodeSeasonNumber } = showProgress ?? {};

  const historyActions = useShowHistoryActions({
    tmdbId: mediaData.tmdbId,
    title: mediaData.tmdbId,
    setHistorySidebarTarget,
    historyItemId,
    nextEpisodeNumber,
    nextEpisodeSeasonNumber,
  });

  const listActions = useListItemToggleHandler({
    type: "show",
    tmdbId: mediaData.tmdbId,
  });

  console.log(mediaLists);

  const listState = {
    isInWatchlist: mediaLists.watchlist,
    isInFavorites: mediaLists.favorites,
  };

  console.log(mediaLists);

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
