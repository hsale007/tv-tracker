import { convertDate, timeConverter } from "../../../utils/converters";
import { useListStatus } from "../../../hooks/useListStatus";
import MediaItemIcons from "../shared/MediaItemicons";
import useToggleWatchlist from "../../../hooks/useToggleWatchlist";
import { getTotalLength } from "../../../utils/showInfo";

export default function ShowInfo({ mediaData, userLists }) {
  const item = mediaData.listItems[0];
  const cast = mediaData.cast;
  const { listStatus, toggleList } = useListStatus(userLists, item);
  const { mutate } = useToggleWatchlist();

  function handleToggleList(slug) {
    if (!userLists) {
      loginToast();
      return;
    }
    toggleList(slug);
    mutate({
      type: item.type,
      mediaId: item.id,
      inList: listStatus[slug],
      slug,
    });
  }

  const totalRuntime = getTotalLength(item.seasons);

  return (
    <>
      <div className="flex flex-col gap-10 mt-6 max-w-[750px]">
        <div className="flex flex-col">
          <div className="text-content font-heading text-3xl tracking-wider flex gap-3 ">
            <h2 className="font-bold">
              {item.title}{" "}
              {`${item.releaseDate ? `(${new Date(item.releaseDate).getFullYear()})` : ""}`}
            </h2>
          </div>
          <div>
            <p className="text-muted font-content text-[.92rem] -mb-5 flex gap-1 items-center">
              {item.ageRating} <span className="font-bold text-lg">·</span>
              {convertDate(item.releaseDate)}
              <span className="font-bold text-lg">·</span>
              <span title="Total time to watch the entire series from start to finish">
                {totalRuntime}
              </span>
              {item.genres?.length > 0 && (
                <>
                  <span className="font-bold text-lg">·</span>
                  {item.genres[0].name}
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
              {item.createdBy.map((creator) => creator.name).join(", ")}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-content border-b-2 border-b-primary font-heading text-lg font-bold max-w-max tracking-wider">
            Overview
          </h3>
          <p className="text-content font-content text-md">{item.overview}</p>
        </div>
        <div className="mt-auto">
          <MediaItemIcons
            listStatus={listStatus}
            handleToggleList={handleToggleList}
          />
        </div>
      </div>
    </>
  );
}
