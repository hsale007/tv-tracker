import { useParams } from "react-router";
import { useMediaItem } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import HorizontalScrollableContianer from "../components/HorizontalScrollableContainer";
import { useRef } from "react";
import useScrollContainer from "../hooks/useScrollContainer";
import useCollapsibleState from "../hooks/useCollapsibleState";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaItemPage() {
  const scrollContainer = useRef(null);

  const { type, idSlug } = useParams();
  if (isNaN(idSlug.split("-")[0]))
    throw new Response("Not Found", { status: 404 });
  const id = parseInt(idSlug.split("-")[0]);

  const mediaItem = useMediaItem(type, id);

  console.log(mediaItem);

  const item = mediaItem.data?.data.listItems[0];
  const cast = mediaItem.data?.data.cast;

  const { hasOverFlow, calculateScroll, handleScroll } = useScrollContainer(
    scrollContainer,
    `${type}-${id}`,
    cast,
  );
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    null,
    `${type}-${id}`,
  );

  if (mediaItem.isLoading) return <LoadingSpinnerPage />;

  if (!mediaItem.isLoading && mediaItem.error)
    throw new Response("Not Found", { status: 404 });
  console.log(hasOverFlow);
  return (
    <div className="max-w-[1800px] ml-30 py-2 px-5 mt-10 pb-20 flex flex-col gap-10">
      <div className="grid grid-cols-[auto_1fr] gap-10 max-w-6xl">
        <div className="max-w-[350px]">
          {item.posterPath ? (
            <figure className="rounded-2xl max-w-[350px]">
              <img
                src={`https://image.tmdb.org/t/p/w500/${item.posterPath}`}
                alt={`Poster for ${item.title}`}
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
            <div className="flex gap-3">
              <h3 className="text-primary font-heading text-lg font-bold">
                Directed By:{" "}
                {cast
                  .filter(
                    (item) => item.job && item.job.toLowerCase() === "director",
                  )
                  .map((d) => d.name)
                  .join(", ")}
              </h3>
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
        <HorizontalScrollableContianer
          isCollapsed={isCollapsed}
          hasOverFlow={hasOverFlow}
          scrollContainer={scrollContainer}
          handleScroll={handleScroll}
          calculateScroll={calculateScroll}
          cardSize={150}
        >
          {cast.map((c) => (
            <div key={c.id}>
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
            </div>
          ))}
        </HorizontalScrollableContianer>
      </div>
    </div>
  );
}
