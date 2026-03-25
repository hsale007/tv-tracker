import HorizontalScrollableContainer from "../components/HorizontalScrollableContainer";
import { useRef, useEffect } from "react";
import useScrollContainer from "../hooks/useScrollContainer";
import useCollapsibleState from "../hooks/useCollapsibleState";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaItemComponenet({ mediaData }) {
  const scrollContainer = useRef(null);

  useEffect(() => {
    console.log(scrollContainer?.current);
    console.log(scrollContainer?.current.scrollWidth);
  }, []);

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

  console.log(item, cast);

  return (
    <div className="mx-10 px-10 mt-10 flex flex-col gap-10 pb-10">
      <div className="grid grid-cols-[auto_1fr] gap-10 max-w-6xl">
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
        <div className="flex flex-col gap-10 py-10">
          <div className="text-content font-heading text-3xl tracking-wider flex gap-3 ">
            <h2 className="font-bold">{item.title}</h2>
            <h2>
              {`${item.releaseDate ? `(${new Date(item.releaseDate).getFullYear()})` : ""}`}
            </h2>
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
                      (item) => item.job && item.job.toLowerCase() === "writer",
                    )
                    .map((d) => d.name)
                    .join(", ")}
                </p>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3">
            <h3 className="text-primary font-heading text-lg font-bold">
              Overview
            </h3>
            <p className="text-content font-content text-md">{item.overview}</p>
          </div>
        </div>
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
              <div
                className="flex flex-col text-[.93rem]
"
              >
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
