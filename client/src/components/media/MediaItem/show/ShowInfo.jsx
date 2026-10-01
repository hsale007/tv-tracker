import { convertDate } from "../../../../utils/converters";
import { useListStatus } from "../../../../hooks/useListStatus";
import MediaItemIcons from "../shared/MediaItemicons";
import useToggleWatchlist from "../../../../hooks/useToggleWatchlist";
import { getTotalLength } from "../../../../utils/showInfo";
import { loginToast } from "../../../../helpers/toast";
import { Link, useLocation } from "react-router";
import { IoArrowBack } from "react-icons/io5";

export default function ShowInfo({ mediaData, userLists, seasonData, slug }) {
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
  const totalRuntime = getTotalLength(
    seasonData ? [seasonData] : mediaData.seasons,
  );

  const releaseDate = seasonData?.airDate || mediaData.releaseDate;

  return (
    <>
      <div className="flex flex-col gap-10 mt-2 max-w-[750px]">
        {seasonData && (
          <div className="flex gap-3 items-center -mb-5 text-[0.9rem]">
            <Link to={`/show/${slug}`}>
              <div className="flex text-md gap-2 items-center font-heading text-content hover:text-primary">
                <IoArrowBack className="" />
                <p className="">{mediaData.title}</p>
              </div>
            </Link>
            <span className="text-content font-heading">/</span>
            <div className="flex gap-2 text-md text-content items-center font-heading">
              <p>Season {seasonData.seasonNumber}</p>
            </div>
          </div>
        )}
        <div className="flex flex-col">
          <div className="text-content font-heading text-3xl tracking-wider flex gap-3 ">
            <h2 className="font-bold">
              {mediaData.title}{" "}
              {`${mediaData.releaseDate ? `(${new Date(mediaData.releaseDate).getFullYear()})` : ""}`}
            </h2>
          </div>
          <div>
            <p className="text-muted font-content text-[.92rem] -mb-5 mt-1 flex gap-1 items-center flex-wrap">
              {mediaData.ageRating} <span className="font-bold text-lg">·</span>
              {convertDate(releaseDate)}
              <span className="font-bold text-lg">·</span>
              <span
                title={`${seasonData ? `Total time to watch S${seasonData.seasonNumber.toString().padStart(2, "0")} from start to finish` : "Total time to watch the entire series from start to finish"}`}
              >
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
          <div className="flex gap-2 flex-wrap">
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
            {seasonData?.overview || mediaData.overview}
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
