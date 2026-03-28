import { useState } from "react";
import { FaChevronCircleDown } from "react-icons/fa";
import useScrollContainer from "../../../hooks/useScrollContainer";
import useCollapsibleState from "../../../hooks/useCollapsibleState";
import { useRef } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import HorizontalScrollableContainer from "../../HorizontalScrollableContainer";
import { convertDate } from "../../../utils/converters";
import { GoDotFill } from "react-icons/go";
import SeasonDropdown from "./SeasonDropdown";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function EpisodeList({ item }) {
  const scrollContainer = useRef(null);
  const headerRef = useRef(null);
  const [currSeason, setCurrSeason] = useState(1);
  const [isSeasonPickerOpen, setIsSeasonPickerOpen] = useState(false);
  const slug = `${item.type}-${item.id}-${currSeason}`;
  const { hasOverFlow, calculateScroll, handleScroll, resetScrollPosition } =
    useScrollContainer(
      scrollContainer,
      null,
      item.seasons.filter((season) => season.seasonNumber === currSeason),
    );
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(slug, slug);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3 w-full">
        <button
          onClick={toggleCollapsed}
          className={`text-content font-heading text-2xl transition-all ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
        >
          <FaChevronCircleDown size={20} />
        </button>
        <div ref={headerRef}>
          <button
            className="text-content flex gap-1.5 items-center hover:opacity-70 cursor-pointer"
            onClick={() => setIsSeasonPickerOpen(!isSeasonPickerOpen)}
          >
            <h2 className="text-2xl text-primary font-heading font-bold">
              Season {currSeason}
            </h2>

            <TiArrowSortedDown
              size={24}
              className={`${!isSeasonPickerOpen ? "rotate-0" : "rotate-180"}`}
            />
          </button>
          {isSeasonPickerOpen && (
            <SeasonDropdown
              headerRef={headerRef}
              setIsSeasonPickerOpen={setIsSeasonPickerOpen}
            >
              {item.seasons.map(({ seasonNumber }) => (
                <button
                  key={seasonNumber}
                  className="flex items-center justify-between cursor-pointer hover:text-primary"
                  onClick={() => {
                    setCurrSeason(seasonNumber);
                    setIsSeasonPickerOpen(false);
                    resetScrollPosition();
                    if (isCollapsed) toggleCollapsed();
                  }}
                >
                  <span key={seasonNumber}>Season {seasonNumber}</span>
                  {seasonNumber === currSeason && (
                    <GoDotFill className="text-primary" />
                  )}
                </button>
              ))}
            </SeasonDropdown>
          )}
        </div>
      </div>
      <HorizontalScrollableContainer
        isCollapsed={isCollapsed}
        hasOverFlow={hasOverFlow}
        handleScroll={handleScroll}
        calculateScroll={calculateScroll}
        type={"episode"}
        ref={scrollContainer}
      >
        {item.seasons
          .find((season) => season.seasonNumber === currSeason)
          .episodes.map((e) => (
            <div key={e.id} className="flex flex-col gap-2">
              {e.stillPath ? (
                <figure className="aspect-[16/9] bg-black/20 snap-start rounded-xl w-[350px]">
                  <img
                    src={`https://image.tmdb.org/t/p/w500/${e.stillPath}`}
                    className="w-full h-auto block rounded-2xl object-cover"
                  />
                </figure>
              ) : (
                <div className="bg-gray-950 aspect-[16/9] rounded-2xl flex justify-center items-center w-[350px]">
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
                <p className="text-content font-heading font-bold font-offset truncate text-lg">
                  {e.episodeNumber}. {e.name}
                </p>

                <p className="text-muted font-content font-offset truncate text-md -mt-1">
                  {convertDate(e.airDate)}
                </p>
              </div>
            </div>
          ))}
      </HorizontalScrollableContainer>
    </div>
  );
}
