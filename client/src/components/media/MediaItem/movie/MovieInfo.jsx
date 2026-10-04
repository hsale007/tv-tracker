import MediaItemActions from "../shared/MediaInfo/MediaItemActions";
import useToggleWatchlist from "../../../../hooks/useToggleWatchlist";
import { loginToast } from "../../../../helpers/toast";
import { useLocation } from "react-router";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaInfo/MediaAttribution";
import MediaOverview from "../shared/MediaInfo/MediaOverview";
import MediaInfo from "../shared/MediaInfo/MediaInfo";
import { timeConverter } from "../../../../utils/converters";

export default function MovieInfo({ mediaData, mediaLists }) {
  const { mutate, isPending } = useToggleWatchlist();
  const location = useLocation();

  function handleToggleList(slug) {
    if (!mediaLists) {
      loginToast(location);
      return;
    }
    mutate({
      type: mediaData.type,
      tmdbId: mediaData.tmdbId,
      inList: mediaLists.has(slug),
      slug,
    });
  }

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
          mediaLists={mediaLists || []}
          handleToggleList={handleToggleList}
          trailer={mediaData.trailer}
          mutatePending={isPending}
        />
      </div>
    </MediaInfo>
  );
}
