import { timeConverter } from "../../../../utils/converters";
import { useState } from "react";
import MediaBreadcrumbs from "../shared/MediaHeader/MediaBreadcrumbs";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import { useEpisodeHistoryActions } from "../../../../hooks/useHistoryActions";

export default function EpisodeInfo({
  episodeData,
  mediaData,
  slug,
  hideOverview,
  historyItemId,
  setHistorySidebarTarget,
}) {
  const historyActions = useEpisodeHistoryActions({
    tmdbId: mediaData.tmdbId,
    seasonNumber: episodeData.seasonNumber,
    episodeNumber: episodeData.episodeNumber,
    historyItemId,
    setHistorySidebarTarget,
    episodeId: episodeData.tmdbId,
  });

  const episodeId = episodeData.tmdbId;
  const director = episodeData.crew
    .filter((crew) => crew.job.toLowerCase() === "director")
    .map((director) => director.name)
    .join(", ");
  const [isUnredactedSet, setIsUnredactedSet] = useState(new Set());
  const toggleUnredacted = (state) => {
    setIsUnredactedSet((prevSet) => {
      const updatedSet = new Set(prevSet);
      if (state) updatedSet.add(episodeId);
      else updatedSet.delete(episodeId);
      return updatedSet;
    });
  };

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
        hideOverview={hideOverview}
        isUnredacted={isUnredactedSet.has(episodeId)}
        setIsUnredacted={(state) => toggleUnredacted(state)}
      />
      <MediaItemActions
        title={mediaData.title}
        releaseDate={mediaData.releaseDate}
        mediaLists={{}}
        tmdbId={mediaData.tmdbId}
        actionType={"episode"}
        trailer={mediaData.trailer}
        episodeItem={episodeData}
        historyAction={historyActions}
        seasonNumber={episodeData.seasonNumber}
        episodeNumber={episodeData.episodeNumber}
      />
    </MediaInfo>
  );
}
