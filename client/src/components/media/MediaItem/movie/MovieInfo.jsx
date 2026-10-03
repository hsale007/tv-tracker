import MediaItemIcons from "../shared/MediaItemicons";
import useToggleWatchlist from "../../../../hooks/useToggleWatchlist";
import { loginToast } from "../../../../helpers/toast";
import { useLocation } from "react-router";
import MediaMeta from "../shared/MediaHeader/MediaMeta";
import MediaHeader from "../shared/MediaHeader/MediaHeader";
import MediaHeaderBlock from "../shared/MediaHeader/MediaHeaderBlock";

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
      <div>
        {director && (
          <div className="flex gap-2 flex-wrap">
            <h3 className="text-primary font-heading text-lg font-bold">
              Directed By:
            </h3>
            <p className="text-content font-heading text-lg font-semibold">
              {director}
            </p>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-content border-b-2 border-b-primary font-heading text-lg font-bold max-w-max tracking-wider">
          Overview
        </h3>
        <p className="text-content font-content text-md">
          {mediaData.overview}
        </p>
      </div>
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
