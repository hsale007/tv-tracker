import { useState } from "react";
import { FaChevronCircleDown, FaChevronCircleRight } from "react-icons/fa";
import useCollapsibleState from "../../../../hooks/useCollapsibleState";
import { useRef } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import HorizontalScrollableContainer from "../../../shared/HorizontalScrollableContainer";
import { GoDotFill } from "react-icons/go";
import SeasonDropdown from "./SeasonDropdown";
import { Link } from "react-router";
import EpisodeCard from "./EpisodeCard";
import { useGetWatchedEpisodes } from "../../../../hooks/useUserHistory";

export default function EpisodeListRow({
  mediaData,
  season,
  slug,
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
  historyItemId,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
}) {
  console.log(nextEpisodeSeasonNumber, nextEpisodeNumber);
  const headerRef = useRef(null);
  const startingEpisodeRef = useRef(null);

  const [currSeason, setCurrSeason] = useState(
    season || nextEpisodeSeasonNumber || 1,
  );
  const [isSeasonPickerOpen, setIsSeasonPickerOpen] = useState(false);

  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    slug,
    "episodes",
  );
  const watchedEpisodes = useGetWatchedEpisodes(
    mediaData.type,
    mediaData.tmdbId,
    historyItemId,
  );
  let watchedEpisodesSet;
  if (!watchedEpisodes.isLoading && watchedEpisodes.data)
    watchedEpisodesSet = new Set(watchedEpisodes.data.data.watchedEpisodes);

  const seasonData = mediaData.seasons.find(
    (s) => s.seasonNumber === currSeason,
  );
  if (isCollapsed === null) return null;

  return (
    <section className="flex flex-col gap-2 group/row ">
      <div className="flex gap-3 w-full items-center ml-5">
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
                  className="flex items-center text-lg justify-between cursor-pointer hover:text-branding"
                  onClick={() => {
                    setCurrSeason(seasonNumber);
                    setIsSeasonPickerOpen(false);
                  }}
                >
                  <span>Season {seasonNumber}</span>
                  {seasonNumber === currSeason && (
                    <GoDotFill className="text-branding" />
                  )}
                </button>
              ))}
            </SeasonDropdown>
          )}
        </div>
        <Link
          className={`${currSeason === season ? "pointer-events-none" : "cursor-pointer"}`}
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${slug}/season/${currSeason}`}
        >
          <FaChevronCircleRight
            size={20}
            className={`${currSeason === season ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
          />
        </Link>
      </div>
      <HorizontalScrollableContainer
        key={currSeason}
        isCollapsed={isCollapsed}
        data={seasonData}
        type={"episode"}
        scrollToRef={startingEpisodeRef}
      >
        {seasonData.episodes.map((e) => (
          <div
            className="min-w-0"
            key={e.tmdbId}
            ref={
              e.episodeNumber === nextEpisodeNumber ? startingEpisodeRef : null
            }
          >
            <EpisodeCard
              mediaData={mediaData}
              episodeItem={e}
              isUnblurred={isUnblurred}
              setIsUnblurred={setIsUnblurred}
              hideSpoilers={hideSpoilers}
              isWatched={watchedEpisodesSet?.has(e.tmdbId)}
            />
          </div>
        ))}
      </HorizontalScrollableContainer>
    </section>
  );
}
