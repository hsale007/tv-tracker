import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import { getTotalLength } from "../../../../utils/showInfo";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaBreadcrumbs from "../shared/MediaHeader/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import useListItemToggleHandler from "../../../../hooks/useToggleWatchlist";

export default function ShowInfo({ mediaData, mediaLists, seasonData, slug }) {
  const { handleToggle, isPending } = useListItemToggleHandler(
    mediaLists !== null,
  );

  const totalRuntime = getTotalLength(
    seasonData ? [seasonData] : mediaData.seasons,
  );

  const runTimeLabel = seasonData
    ? `Total time to watch S${seasonData.seasonNumber.toString().padStart(2, "0")} from start to finish`
    : "Total time to watch the entire series from start to finish";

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
        {seasonData && (
          <MediaBreadcrumbs
            slug={slug}
            title={mediaData.title}
            seasonNumber={seasonData.seasonNumber}
          />
        )}
      </MediaHeaderBlock>
      <MediaAttribution creator={creator} />
      <MediaOverview overview={seasonData?.overview || mediaData.overview} />
      <div className="mt-auto">
        <MediaItemActions
          title={mediaData.title}
          mediaLists={mediaLists}
          trailer={mediaData.trailer}
          mutatePending={isPending}
          handleToggle={(listSlug) =>
            handleToggle(
              mediaData.type,
              mediaData.tmdbId,
              mediaLists?.has(listSlug),
              listSlug,
            )
          }
        />
      </div>
    </MediaInfo>
  );
}
