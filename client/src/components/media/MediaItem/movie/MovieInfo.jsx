import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import { timeConverter } from "../../../../utils/converters";
import useListItemToggleHandler from "../../../../hooks/useToggleWatchlist";

export default function MovieInfo({ mediaData, mediaLists }) {
  const { handleToggle, isPending } = useListItemToggleHandler(
    mediaLists !== null,
  );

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
      <div className="mt-auto">
        <MediaItemActions
          title={mediaData.title}
          mediaLists={mediaLists}
          handleToggle={(listSlug) =>
            handleToggle(
              mediaData.type,
              mediaData.tmdbId,
              mediaLists?.has(listSlug),
              listSlug,
            )
          }
          trailer={mediaData.trailer}
          mutatePending={isPending}
        />
      </div>
    </MediaInfo>
  );
}
