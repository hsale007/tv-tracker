import { convertDate, timeConverter } from "../../../../utils/converters";
import { useListStatus } from "../../../../hooks/useListStatus";
import MediaItemIcons from "../shared/MediaItemicons";
import useToggleWatchlist from "../../../../hooks/useToggleWatchlist";
import { loginToast } from "../../../../helpers/toast";
import { useLocation } from "react-router";

export default function MovieInfo({ mediaData, userLists }) {
  const cast = mediaData.cast;
  const { listStatus, toggleList } = useListStatus(userLists, mediaData);
  const { mutate } = useToggleWatchlist();
  const location = useLocation();

  function handleToggleList(slug) {
    if (!userLists) {
      loginToast(location);
      return;
    }
    toggleList(slug);
    mutate({
      type: mediaData.type,
      mediaId: mediaData.id,
      inList: listStatus[slug],
      slug,
    });
  }

  const director = cast
    .filter((cast) => cast.job && cast.job.toLowerCase() === "director")
    .map((d) => d.name)
    .join(", ");

  return (
    <>
      <div className="flex flex-col gap-10 mt-6 max-w-[750px]">
        <div className="flex flex-col">
          <div className="text-content font-heading text-3xl tracking-wider flex gap-3 ">
            <h2 className="font-bold">
              {mediaData.title}{" "}
              {`${mediaData.releaseDate ? `(${new Date(mediaData.releaseDate).getFullYear()})` : ""}`}
            </h2>
          </div>
          <div>
            <p className="text-muted font-content text-[.92rem] -mb-5 mt-0.5 flex gap-1 items-center flex-wrap">
              {mediaData.ageRating} <span className="font-bold text-lg">·</span>
              {convertDate(mediaData.releaseDate)}
              <span className="font-bold text-lg">·</span>
              {timeConverter(mediaData.runtime)}
              {mediaData.genres?.length > 0 && (
                <>
                  <span className="font-bold text-lg">·</span>
                  {mediaData.genres[0].name}
                </>
              )}
            </p>
          </div>
        </div>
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
            listStatus={listStatus}
            handleToggleList={handleToggleList}
            trailer={mediaData.trailer}
          />
        </div>
      </div>
    </>
  );
}
