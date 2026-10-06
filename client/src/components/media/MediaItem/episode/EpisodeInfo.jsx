import { timeConverter } from "../../../../utils/converters";
import { useState } from "react";
import MediaBreadcrumbs from "../shared/MediaHeader/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";

export default function EpisodeInfo({
  episodeData,
  mediaData,
  slug,
  hideOverview,
}) {
  const seasonItems = mediaData.seasons?.find(
    (curr) => curr.seasonNumber === parseInt(episodeData.seasonNumber),
  );
  const director = episodeData.crew
    .filter((crew) => crew.job.toLowerCase() === "director")
    .map((director) => director.name)
    .join(", ");
  const [isRedacted, setIsRedacted] = useState(
    seasonItems.episodes.reduce(
      (acc, item) => ({
        ...acc,
        [item.tmdbId]: hideOverview,
      }),
      {},
    ),
  );
  // // console.log(isRedacted);
  return (
    <MediaInfo>
      <MediaHeaderBlock
        ageRating={mediaData.ageRating}
        title={episodeData.title}
        releaseDate={episodeData.airDate}
        runtime={{
          runtime: timeConverter(episodeData.runtime),
          label: "Episode Duration",
        }}
        genres={mediaData.genres}
      >
        <MediaBreadcrumbs
          slug={slug}
          title={mediaData.title}
          seasonNumber={episodeData.seasonNumber}
          episodeNumber={episodeData.episodeNumber}
        />
      </MediaHeaderBlock>
      <MediaAttribution director={director} />
      <MediaOverview
        overview={episodeData.overview}
        id={episodeData.tmdbId}
        hideOverview={hideOverview}
        isRedacted={isRedacted[episodeData.tmdbId]}
        setIsRedacted={(id, state) =>
          setIsRedacted((prevRedacted) => ({
            ...prevRedacted,
            [id]: state,
          }))
        }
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
