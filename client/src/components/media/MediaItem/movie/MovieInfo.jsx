import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import { timeConverter } from "../../../../utils/converters";

export default function MovieInfo({
  mediaData,
  mediaLists,
  historyItemId,
  setHistorySidebarTarget,
}) {
  const director = mediaData.cast
    ?.filter((cast) => cast.job && cast.job.toLowerCase() === "director")
    ?.map((d) => d.name)
    .join(", ");

  return (
    <MediaInfo>
      <MediaHeaderBlock
        title={mediaData.title}
        releaseDate={mediaData.releaseDate}
        runtime={{
          runtime: timeConverter(mediaData.runtime),
          label: "Movie Duration",
        }}
        genres={mediaData.genres}
        ageRating={mediaData.ageRating}
      />
      <MediaAttribution director={director} />
      <MediaOverview overview={mediaData.overview} />
      <MediaItemActions
        title={mediaData.title}
        releaseDate={mediaData.releaseDate}
        mediaLists={mediaLists}
        tmdbId={mediaData.tmdbId}
        actionType={"movie"}
        trailer={mediaData.trailer}
        setHistorySidebarTarget={setHistorySidebarTarget}
        historyItemId={historyItemId}
      />
    </MediaInfo>
  );
}
