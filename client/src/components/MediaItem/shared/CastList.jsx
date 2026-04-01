import HorizontalScrollableContainer from "../../HorizontalScrollableContainer";
import useScrollContainer from "../../../hooks/useScrollContainer";
import useCollapsibleState from "../../../hooks/useCollapsibleState";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { FaChevronCircleDown } from "react-icons/fa";
import { useRef } from "react";

export default function CastList({ cast, slug }) {
  const scrollContainer = useRef(null);

  const { hasOverFlow, calculateScroll, handleScroll } = useScrollContainer(
    scrollContainer,
    slug,
    cast,
  );
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(slug, "cast");
  if (isCollapsed === null) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3 w-full">
        <button
          onClick={toggleCollapsed}
          className={`text-content font-heading text-2xl transition-all ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
        >
          <FaChevronCircleDown size={20} />
        </button>
        <div className="flex gap-3 items-center">
          <h2 className="text-2xl text-primary font-heading font-bold">
            Top Cast
          </h2>
        </div>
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
  );
}
