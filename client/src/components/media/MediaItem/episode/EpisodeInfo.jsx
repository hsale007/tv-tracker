import { timeConverter } from "../../../../utils/converters";
import { useEffect, useState } from "react";
import MediaBreadcrumbs from "../shared/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaAttribution";
import MediaOverview from "../shared/MediaOverview";
import MediaInfo from "../shared/MediaInfo";

export default function EpisodeInfo({
  episodeData,
  mediaData,
  showLink,
  isRedacted,
}) {
  const [isUnredacted, setIsUnRedacted] = useState(false);

  useEffect(() => {
    setIsUnRedacted(false);
  }, [episodeData.id]);

  const director = episodeData.crew
    .filter((crew) => crew.job.toLowerCase() === "director")
    .map((director) => director.name)
    .join(", ");

  return (
    <MediaInfo>
      {/* breacrumbs */}
      <MediaBreadcrumbs
        slug={showLink}
        title={mediaData.title}
        seasonNumber={episodeData.seasonNumber}
        episodeNumber={episodeData.episodeNumber}
      />
      <MediaHeaderBlock
        ageRating={mediaData.ageRating}
        title={episodeData.title}
        releaseDate={episodeData.airDate}
        runtime={{
          runtime: timeConverter(episodeData.runtime),
          label: "Episode Duration",
        }}
        genres={mediaData.genres}
      />
      <MediaAttribution director={director} />
      <MediaOverview
        overview={episodeData.overview}
        isRedacted={isRedacted}
        isUnredacted={isUnredacted}
        setIsUnRedacted={setIsUnRedacted}
      />
      {/* <div className="mt-auto">
          <MediaItemActions
            listStatus={listStatus}
            handleToggleList={handleToggleList}
          />
        </div> */}
    </MediaInfo>
  );
}
