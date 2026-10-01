import { convertDate, timeConverter } from "../../../../utils/converters";
import { Link } from "react-router";
import { IoArrowBack } from "react-icons/io5";
import { useEffect, useState } from "react";

export default function EpisodeInfo({
  episodeData,
  mediaData,
  showLink,
  isRedacted,
}) {
  const [isUnredacted, setIsUnRedacted] = useState(false);

  useEffect(() => {
    setIsUnRedacted(false);
  }, [episodeData.id]);

  const director = episodeData.crew
    .filter((crew) => crew.job.toLowerCase() === "director")
    .map((director) => director.name)
    .join(", ");

  return (
    <>
      <div className="flex flex-col gap-6 mt-1 max-w-[750px]">
        {/* breacrumbs */}
        <div className="flex gap-3 items-center text-[0.9rem] flex-wrap">
          <div>
            <Link to={`/${showLink}`}>
              <div className="flex text-md gap-2 items-center font-heading text-content hover:text-primary">
                <IoArrowBack className="" />
                <p className="">{mediaData.title}</p>
              </div>
            </Link>
          </div>
          <span className="text-content font-heading">/</span>

          <div className="flex gap-2 text-md text-content items-center font-heading">
            <Link to={`/${showLink}/season/${episodeData.seasonNumber}`}>
              <p className="hover:text-primary">
                Season {episodeData.seasonNumber}
              </p>
            </Link>
            <span className="font-bold text-lg">·</span>
            <p>Episode {episodeData.episodeNumber}</p>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="text-content font-heading text-3xl tracking-wider flex gap-3 ">
            <h2 className="font-bold">
              {episodeData.title}{" "}
              {`${episodeData.airDate ? `(${new Date(episodeData.airDate).getFullYear()})` : ""}`}
            </h2>
          </div>
          <div>
            <p className="text-muted font-content text-[.92rem] -mb-5 mt-1 flex gap-1 items-center flex-wrap">
              {mediaData.ageRating} <span className="font-bold text-lg">·</span>
              {convertDate(episodeData.airDate)}
              <span className="font-bold text-lg">·</span>
              <span>{timeConverter(episodeData.runtime)}</span>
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
              <h3 className="text-content border-b-2 border-b-primary font-heading text-lg font-bold">
                Directed By:
              </h3>
              <p className="text-content font-heading text-lg font-semibold">
                {director}
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col mt-6 gap-3">
          <h3 className="text-content border-b-2 border-b-primary font-heading text-lg font-bold max-w-max tracking-wider">
            Overview
          </h3>
          <div className="flex items-center justify-center relative">
            {isRedacted && isUnredacted && (
              <button
                className="absolute cursor-pointer -bottom-6 left-0 opacity-70 text-[0.82rem] hover:opacity-100"
                onClick={() => setIsUnRedacted(false)}
              >
                <span className="text-content font-content text-md hover:text-primary transition-all ">
                  Hide Overview
                </span>
              </button>
            )}
            <p
              className={`text-content font-content text-md transition-all duration-300 ${isRedacted && !isUnredacted && "bg-black text-transparent px-1 rounded cursor-pointer select-none"}`}
            >
              {episodeData.overview}
            </p>
            {isRedacted && !isUnredacted && (
              <button
                className="absolute cursor-pointer"
                onClick={() => setIsUnRedacted(true)}
              >
                <span className="text-content font-content text-md hover:text-primary transition-all ">
                  Click to reveal episode overview
                </span>
              </button>
            )}
          </div>
        </div>
        {/* <div className="mt-auto">
          <MediaItemIcons
            listStatus={listStatus}
            handleToggleList={handleToggleList}
          />
        </div> */}
      </div>
    </>
  );
}
