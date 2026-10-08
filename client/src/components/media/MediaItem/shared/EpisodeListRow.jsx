import { useState } from "react";
import { FaChevronCircleDown, FaChevronCircleRight } from "react-icons/fa";
import useCollapsibleState from "../../../../hooks/useCollapsibleState";
import { useRef } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import HorizontalScrollableContainer from "../../../shared/HorizontalScrollableContainer";
import { convertDate, timeConverter } from "../../../../utils/converters";
import { GoDotFill } from "react-icons/go";
import SeasonDropdown from "./SeasonDropdown";
import { Link } from "react-router";
import { generateSlug } from "../../../../utils/generateSlug";
import MediaPoster from "../../shared/MediaPoster";

export default function EpisodeListRow({
  mediaData,
  season,
  slug,
  isBlured,
  setIsBlured,
  hideSpoilers,
}) {
  const headerRef = useRef(null);
  const [currSeason, setCurrSeason] = useState(season || 1);
  const [seasonData, setSeasonData] = useState(
    mediaData.seasons.find((s) => s.seasonNumber === season),
  );
  const [isSeasonPickerOpen, setIsSeasonPickerOpen] = useState(false);
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    slug,
    "episodes",
  );

  function updateSeason(newSeason) {
    setCurrSeason(newSeason);
    setSeasonData(
      mediaData.seasons.find((season) => season.seasonNumber === newSeason),
    );
  }

  if (isCollapsed === null) return null;
  // // console.log(hideSpoilers, isBlured);

  return (
    <section className="flex flex-col gap-2 group/row">
      <div className="flex gap-3 w-full items-center">
        <button
          onClick={toggleCollapsed}
          className={`text-content font-heading text-2xl transition-all ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
        >
          <FaChevronCircleDown size={20} />
        </button>
        <div ref={headerRef}>
          <button
            className="text-content flex gap-1.5 items-center hover:opacity-70 cursor-pointer"
            onClick={() => {
              if (isCollapsed) toggleCollapsed();
              setIsSeasonPickerOpen((prev) => !prev);
            }}
          >
            <h2 className="text-2xl text-primary font-heading font-bold">
              Season {currSeason}
            </h2>

            <TiArrowSortedDown
              size={24}
              className={`${!isSeasonPickerOpen ? "rotate-0" : "rotate-180"} transition-transform duration-250`}
            />
          </button>
          {isSeasonPickerOpen && (
            <SeasonDropdown
              headerElem={headerRef.current}
              setIsSeasonPickerOpen={setIsSeasonPickerOpen}
            >
              {mediaData.seasons.map(({ seasonNumber }) => (
                <button
                  key={seasonNumber}
                  className="flex items-center text-lg justify-between cursor-pointer hover:text-primary"
                  onClick={() => {
                    updateSeason(seasonNumber);
                    setIsSeasonPickerOpen(false);
                  }}
                >
                  <span>Season {seasonNumber}</span>
                  {seasonNumber === currSeason && (
                    <GoDotFill className="text-primary" />
                  )}
                </button>
              ))}
            </SeasonDropdown>
          )}
        </div>
        <Link
          className={`${currSeason === season ? "pointer-events-none" : "cursor-pointer"}`}
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${currSeason}`}
        >
          <FaChevronCircleRight
            size={20}
            className={`${currSeason === season ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
          />
        </Link>
      </div>
      <HorizontalScrollableContainer
        isCollapsed={isCollapsed}
        data={seasonData}
        type={"episode"}
      >
        {mediaData.seasons
          .find((season) => season.seasonNumber === currSeason)
          .episodes.map((e) => (
            <div key={e.tmdbId}>
              <Link
                state={{ scrollToTop: true }}
                to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${e.seasonNumber}/episode/${e.episodeNumber}`}
              >
                <div className="flex flex-col gap-2">
                  <div className="relative overflow-hidden">
                    <MediaPoster
                      posterUrl={e.stillPath}
                      id={e.tmdbId}
                      type="episodeCard"
                      isBlured={
                        typeof isBlured === "object"
                          ? isBlured[e.tmdbId]
                          : isBlured
                      }
                      setIsBlured={setIsBlured}
                      hideSpoilers={hideSpoilers}
                    />
                    <p className="absolute bottom-0 ml-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1">
                      {timeConverter(e.runtime)}
                    </p>
                  </div>
                  <div className="flex flex-col text-[.93rem]">
                    <p className="text-content font-heading font-bold font-offset truncate text-lg">
                      {e.episodeNumber}. {e.title}
                    </p>
                    <p className="text-muted font-content font-offset truncate text-md -mt-1">
                      {convertDate(e.airDate)}
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
      </HorizontalScrollableContainer>
    </section>
  );
}
