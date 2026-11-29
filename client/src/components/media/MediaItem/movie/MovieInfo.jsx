import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import { timeConverter } from "../../../../utils/converters";
import { useMovieHistoryActions } from "../../../../hooks/history/useHistoryActions";
import { getHistoryState } from "../../../history/historyHelpers";
import { format } from "date-fns";
import useListItemToggleHandler from "../../../../hooks/useToggleUserListItem";

export default function MovieInfo({
  mediaData,
  mediaLists,
  historyItemId,
  setHistorySidebarTarget,
}) {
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
    type,
  } = mediaData;

  const historyActions = useMovieHistoryActions({
    tmdbId,
    historyItemId,
    setHistorySidebarTarget,
    title,
  });

  const historyState = {
    isWatched: mediaLists["history"].isInHistory,
    isCompleted: mediaLists["history"].isInHistory,
    isReleased: format(new Date(), `yyyy-MM-dd`) >= releaseDate,
  };

  const listActions = useListItemToggleHandler({
    type,
    tmdbId,
  });

  const listState = {
    isInWatchlist: mediaLists["watchlist"],
    isInFavorites: mediaLists["favorites"],
  };

  const director = cast
    ?.filter((cast) => cast.job && cast.job.toLowerCase() === "director")
    ?.map((d) => d.name)
    .join(", ");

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
