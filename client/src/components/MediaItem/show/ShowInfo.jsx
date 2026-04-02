import { convertDate } from "../../../utils/converters";
import { useListStatus } from "../../../hooks/useListStatus";
import MediaItemIcons from "../shared/MediaItemicons";
import useToggleWatchlist from "../../../hooks/useToggleWatchlist";
import { getTotalLength } from "../../../utils/showInfo";
import { loginToast } from "../../../helpers/toast";
import { useLocation } from "react-router";

export default function ShowInfo({ mediaData, userLists }) {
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

  const totalRuntime = getTotalLength(mediaData.seasons);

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
            <p className="text-muted font-content text-[.92rem] -mb-5 flex gap-1 items-center">
              {mediaData.ageRating} <span className="font-bold text-lg">·</span>
              {convertDate(mediaData.releaseDate)}
              <span className="font-bold text-lg">·</span>
              <span title="Total time to watch the entire series from start to finish">
                {totalRuntime}
              </span>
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
          <div className="flex gap-3">
            <h3 className="text-primary font-heading text-lg font-bold">
              Created By:
            </h3>
            <p className="text-content font-heading text-lg font-semibold">
              {mediaData.createdBy.map((creator) => creator.name).join(", ")}
            </p>
          </div>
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
