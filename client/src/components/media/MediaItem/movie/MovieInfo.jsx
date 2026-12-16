import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import { timeConverter } from "../../../../utils/converters";
import { useMovieHistoryActions } from "../../../../hooks/history/useHistoryActions";
import useListItemToggleHandler from "../../../../hooks/userLists/useToggleUserListItem";
import { isMediaReleased } from "../../../../utils/mediaUtils";

export default function MovieInfo({ mediaData, mediaLibrary, historyItemId }) {
  const {
    title,
    releaseDate,
    runtime,
    genres,
    ageRating,
    cast,
    overview,
    trailer,
    tmdbId,
    type: mediaType,
  } = mediaData;

  const historyActions = useMovieHistoryActions({
    tmdbId,
    title: mediaData.title,
    historyItemId,
  });

  const historyState = {
    isWatched: mediaLibrary?.history?.isInHistory ?? false,
    isCompleted: mediaLibrary?.history?.isInHistory ?? false,
    isReleased: isMediaReleased(releaseDate),
    areHistoryActionsDisabled: mediaLibrary !== null && !mediaLibrary?.history,
  };

  const listActions = useListItemToggleHandler({
    mediaType,
    tmdbId,
  });

  console.log({ mediaLibrary });

  const listState = {
    isInWatchlist: mediaLibrary?.watchlist?.isInList ?? false,
    isInFavorites: mediaLibrary?.favorites?.isInList ?? false,
    watchlistId: mediaLibrary?.watchlist?.id,
    favoritesId: mediaLibrary?.favorites?.id,
    areListActionsDisabled:
      mediaLibrary !== null &&
      (!mediaLibrary?.watchlist || !mediaLibrary?.favorites),
  };

  const director = cast
    ?.filter((cast) => cast.job && cast.job.toLowerCase() === "director")
    ?.map((d) => d.name)
    .join(", ");

  console.log("in here", { historyState });

  return (
    <MediaInfo>
      <MediaHeaderBlock
        title={title}
        releaseDate={releaseDate}
        runtime={{
          runtime: timeConverter(runtime),
          label: "Movie Duration",
        }}
        genres={genres}
        ageRating={ageRating}
      />
      <MediaAttribution director={director} />
      <MediaOverview overview={overview} />
      <MediaItemActions
        displayTitle={title}
        actionType={"movie"}
        trailer={trailer}
        historyActions={historyActions}
        historyState={historyState}
        listActions={listActions}
        listState={listState}
      />
    </MediaInfo>
  );
}
