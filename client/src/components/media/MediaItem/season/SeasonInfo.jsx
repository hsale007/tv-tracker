import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import { getTotalLength } from "../../../../utils/showInfo";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaBreadcrumbs from "../shared/MediaHeader/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import { useSeasonHistoryActions } from "../../../../hooks/useHistoryActions";

export default function SeasonInfo({
  mediaData,
  seasonData,
  slug,
  setHistorySidebarTarget,
  historyItemId,
}) {
  const historyActions = useSeasonHistoryActions({
    tmdbId: mediaData.tmdbId,
    seasonNumber: seasonData.seasonNumber,
    historyItemId,
    setHistorySidebarTarget,
  });

  const totalRuntime = getTotalLength([seasonData]);

  const runTimeLabel = `Total time to watch S${seasonData.seasonNumber.toString().padStart(2, "0")} from start to finish`;

  const releaseDate = seasonData?.airDate || mediaData.releaseDate;
  const creator = mediaData.createdBy.map((creator) => creator.name).join(", ");

  return (
    <MediaInfo>
      <MediaHeaderBlock
        title={mediaData.title}
        releaseDate={releaseDate}
        runtime={{ runtime: totalRuntime, label: runTimeLabel }}
        genres={mediaData.genres}
        ageRating={mediaData.ageRating}
      >
        <MediaBreadcrumbs
          slug={slug}
          title={mediaData.title}
          seasonNumber={seasonData.seasonNumber}
        />
      </MediaHeaderBlock>
      <MediaAttribution creator={creator} />
      <MediaOverview overview={seasonData.overview || mediaData.overview} />
      <MediaItemActions
        title={mediaData.title}
        releaseDate={mediaData.releaseDate}
        trailer={mediaData.trailer}
        actionType={"season"}
        tmdbId={mediaData.tmdbId}
        seasonNumber={seasonData.seasonNumber}
        historyItemId={historyItemId}
        historyActions={historyActions}
      />
    </MediaInfo>
  );
}
