import MediaItemIcons from "../shared/MediaItemicons";
import useToggleWatchlist from "../../../../hooks/useToggleWatchlist";
import { loginToast } from "../../../../helpers/toast";
import { useLocation } from "react-router";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";
import MediaAttribution from "../shared/MediaAttribution";
import MediaOverview from "../shared/MediaOverview";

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
      mediaId: mediaData.tmdbId,
      inList: mediaLists.some((list) => list.slug === slug),
      slug,
    });
  }

  const director = mediaData.cast
    ?.filter((cast) => cast.job && cast.job.toLowerCase() === "director")
    .map((d) => d.name)
    .join(", ");

  return (
    <section className="flex flex-col gap-10 mt-6">
      <MediaHeaderBlock mediaData={mediaData} />
      <MediaAttribution director={director} />
      <MediaOverview overview={mediaData.overview} />
      <div className="mt-auto">
        <MediaItemIcons
          mediaLists={mediaLists || []}
          handleToggleList={handleToggleList}
          trailer={mediaData.trailer}
          mutatePending={isPending}
        />
      </div>
    </section>
  );
}
