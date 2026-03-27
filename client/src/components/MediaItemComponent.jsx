import HorizontalScrollableContainer from "../components/HorizontalScrollableContainer";
import { useRef, useEffect } from "react";
import useScrollContainer from "../hooks/useScrollContainer";
import useCollapsibleState from "../hooks/useCollapsibleState";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { convertDate, timeConverter, formatNumber } from "../utils/converters";
import DetailContentTruncate from "./DetailContentTruncate";
import DetailsSection from "./DetailsSection";

export default function MediaItemComponenet({ mediaData }) {
  const scrollContainer = useRef(null);

  const item = mediaData.listItems[0];
  const cast = mediaData.cast;

  const { hasOverFlow, calculateScroll, handleScroll } = useScrollContainer(
    scrollContainer,
    `${mediaData.type}-${mediaData.id}`,
    cast,
  );
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    null,
    `${mediaData.type}-${mediaData.id}`,
  );

  return (
    <div className="mx-10 px-10 mt-10 flex flex-col gap-10 pb-10">
      <div className="grid grid-cols-[auto_1fr_auto] gap-10 max-w-[1550px]">
        <div className="max-w-[350px]">
          {item.posterPath ? (
            <figure className="rounded-2xl max-w-[350px]">
              <img
                src={`https://image.tmdb.org/t/p/w500/${item.posterPath}`}
                alt={`Profile Image of ${item.name}`}
                className="w-[350px]  rounded-2xl block"
              />
            </figure>
          ) : (
            <div className="bg-gray-950 aspect-2/3 rounded-2xl flex justify-center items-center">
              <div className="flex items-center justify-between gap-1 max-w-full overflow-hidden">
                <PiTelevisionBold size={26} className="text-content" />
                <h1 className="text-xl font-bold text-branding font-branding">
                  Tracker
                </h1>
                <PiFilmReelFill size={26} className="text-content" />
              </div>
            </div>
          )}
        </div>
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
                {timeConverter(item.runtime)}
                {item.genres?.length > 0 && (
                  <>
                    <span className="font-bold text-lg">·</span>
                    {item.genres[0].name}
                  </>
                )}
              </p>
            </div>
          </div>

          {item.type === "movie" && (
            <div>
              <div className="flex gap-3">
                <h3 className="text-primary font-heading text-lg font-bold">
                  Directed By:
                </h3>
                <p className="text-content font-heading text-lg font-semibold">
                  {cast
                    .filter(
                      (item) =>
                        item.job && item.job.toLowerCase() === "director",
                    )
                    .map((d) => d.name)
                    .join(", ")}
                </p>
              </div>
              <div className="flex gap-3">
                <h3 className="text-primary font-heading text-lg font-bold">
                  Written By:
                </h3>
                <p className="text-content font-heading text-lg font-semibold">
                  {cast
                    .filter(
                      (item) =>
                        item.job?.toLowerCase() === "writer" ||
                        item.job?.toLowerCase() === "screenplay",
                    )
                    .map((d) => d.name)
                    .join(", ")}
                </p>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3">
            <h3 className="text-content border-b-2 border-b-primary font-heading text-lg font-bold max-w-max tracking-wider">
              Overview
            </h3>
            <p className="text-content font-content text-md">{item.overview}</p>
          </div>
        </div>
        <DetailsSection mediaData={mediaData} />
      </div>

      <div className="flex flex-col gap-3 w-full">
        <div>
          <h2 className="text-2xl text-primary font-heading font-bold">
            Top Cast
          </h2>
        </div>
        <HorizontalScrollableContainer
          isCollapsed={isCollapsed}
          hasOverFlow={hasOverFlow}
          handleScroll={handleScroll}
          calculateScroll={calculateScroll}
          type={"cast"}
          ref={scrollContainer}
        >
          {cast.map((c) => (
            <div
              key={`${c.id}-${c.job || c.character}`}
              className="flex flex-col gap-2"
            >
              {c.profilePath ? (
                <figure className="aspect-2/3 bg-black/20 snap-start rounded-xl w-[150px]">
                  <img
                    src={`https://image.tmdb.org/t/p/w200/${c.profilePath}`}
                    className="w-full h-auto block rounded-2xl object-cover"
                  />
                </figure>
              ) : (
                <div className="bg-gray-950 aspect-2/3 rounded-2xl flex justify-center items-center w-[150px]">
                  <div className="flex items-center justify-between gap-1 max-w-full overflow-hidden">
                    <PiTelevisionBold size={26} className="text-content" />
                    <h1 className="text-xl font-bold text-branding font-branding">
                      Tracker
                    </h1>
                    <PiFilmReelFill size={26} className="text-content" />
                  </div>
                </div>
              )}
              <div className="flex flex-col text-[.93rem]">
                <p className="text-content font-content font-bold font-offset truncate">
                  {c.name}
                </p>
                <p className="text-muted font-content font-offset truncate -mt-1">
                  {c.character}
                </p>
              </div>
            </div>
          ))}
        </HorizontalScrollableContainer>
      </div>
    </div>
  );
}
