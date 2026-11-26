import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import { getTotalLength } from "../../../../utils/showInfo";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaBreadcrumbs from "../shared/MediaHeader/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import { useSeasonHistoryActions } from "../../../../hooks/useHistoryActions";
import { useGetMediaLists } from "../../../../hooks/useUserLibrary";
import { getHistoryState } from "../../../history/historyHelpers";

export default function SeasonInfo({
  mediaData,
  seasonData,
  setHistorySidebarTarget,
  historyItemId,
  historyState,
  slug,
}) {
  const {
    title,
    overview: mediaOverview,
    genres,
    createdBy,
    ageRating,
    releaseDate: mediaReleaseDate,
    trailer,
  } = mediaData;
  const {
    seasonNumber,
    overview: seasonOverview,
    airDate: seasonAirDate,
  } = seasonData;

  const historyActions = useSeasonHistoryActions({
    tmdbId: mediaData.tmdbId,
    seasonNumber: seasonData.seasonNumber,
    historyItemId,
    setHistorySidebarTarget,
  });

  const totalRuntime = getTotalLength([seasonData]);
  const displayTitle = `Season ${seasonNumber}`;

  const runTimeLabel = `Total time to watch ${displayTitle} from start to finish`;

  const creator = createdBy.map((creator) => creator.name).join(", ");
  const releaseDate = seasonAirDate || mediaReleaseDate;

  return (
    <MediaInfo>
      <MediaHeaderBlock
        title={title}
        releaseDate={releaseDate}
        runtime={{ runtime: totalRuntime, label: runTimeLabel }}
        genres={genres}
        ageRating={ageRating}
      >
        <MediaBreadcrumbs
          slug={slug}
          title={title}
          seasonNumber={seasonNumber}
        />
      </MediaHeaderBlock>
      <MediaAttribution creator={creator} />
      <MediaOverview overview={seasonOverview || mediaOverview} />
      <MediaItemActions
        displayTitle={displayTitle}
        trailer={trailer}
        actionType={"season"}
        historyItemId={historyItemId}
        historyActions={historyActions}
        historyState={historyState}
      />
    </MediaInfo>
  );
}
