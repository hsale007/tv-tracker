import { convertDate } from "../../../../utils/converters";
import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import useToggleWatchlist from "../../../../hooks/useToggleWatchlist";
import { getTotalLength } from "../../../../utils/showInfo";
import { loginToast } from "../../../../helpers/toast";
import { useLocation } from "react-router";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaBreadcrumbs from "../shared/MediaHeader/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";

export default function ShowInfo({ mediaData, mediaLists, seasonData, slug }) {
  const { mutate, isPending } = useToggleWatchlist();
  const location = useLocation();

  function handleToggleList(slug) {
    if (!mediaLists) {
      loginToast(location);
      return;
    }
    mutate({
      type: mediaData.type,
      mediaId: mediaData.tmdbId,
      inList: mediaLists.has(slug),
      slug,
    });
  }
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
          mediaLists={mediaLists || []}
          handleToggleList={handleToggleList}
          trailer={mediaData.trailer}
          mutatePending={isPending}
        />
      </div>
    </MediaInfo>
  );
}
