import { useState } from "react";
import { FaChevronCircleDown, FaChevronCircleRight } from "react-icons/fa";
import useCollapsibleState from "../../../../hooks/useCollapsibleState";
import { useRef } from "react";
import HorizontalScrollableContainer from "../../../shared/HorizontalScrollableContainer";
import SeasonDropdown from "./SeasonDropdown";
import { Link } from "react-router";
import EpisodeCard from "./EpisodeCard";
import EmptyListRow from "../../../shared/EmptyListRow";

export default function EpisodeListRow({
  mediaData,
  slug,
  spoilerControls,
  showProgress,
  seasonNumber,
  episodeNumber,
  historyItemId,
  setHistorySidebarTarget,
  watchedEpisodesSet,
}) {
  const { nextEpisodeSeasonNumber, nextEpisodeNumber } = showProgress || {};

  console.log({
    showProgress,
    seasonNumber,
    nextEpisodeSeasonNumber: seasonNumber || nextEpisodeSeasonNumber,
  });

  const startingEpisodeRef = useRef(null);
  const hasUserSelectedSeason = useRef(null);

  const [selectedSeason, setSelectedSeason] = useState(
    seasonNumber || nextEpisodeSeasonNumber || 1,
  );

  const {
    isCollapsed,
    toggleCollapsed,
    expand: expandContainer,
  } = useCollapsibleState(slug, "episodes");

  const seasonData = mediaData.seasons.find(
    (s) => s.seasonNumber === selectedSeason,
  );
  const targetEpisodeNumber =
    hasUserSelectedSeason.current || seasonNumber != null
      ? (episodeNumber ?? 1)
      : nextEpisodeNumber;

  console.log({
    showProgress,
    seasonNumber,
    nextEpisodeSeasonNumber: seasonNumber || nextEpisodeSeasonNumber,
    selectedSeason,
  });

  return (
    <section className="flex flex-col gap-2 group/row ">
      <div className="flex gap-3 lg:ml-2 items-center">
        <button
          onClick={toggleCollapsed}
          className={`text-content font-heading text-2xl transition-transform duration-250 ease-in-out cursor-pointer shrink-0 ${isCollapsed ? "rotate-0" : "rotate-180"}`}
        >
          <FaChevronCircleDown className="size-3.5 sm:size-4.5" />
        </button>
        <SeasonDropdown
          seasons={mediaData.seasons.map(({ seasonNumber }) => seasonNumber)}
          selectedSeason={selectedSeason}
          setSelectedSeason={(seasonNumber) => {
            setSelectedSeason(seasonNumber);
            hasUserSelectedSeason.current = true;
          }}
          expandContainer={expandContainer}
        />
        <Link
          className={`${selectedSeason === seasonNumber ? "pointer-events-none" : "cursor-pointer"}`}
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${slug}/season/${selectedSeason}`}
        >
          <FaChevronCircleRight
            className={`className="size-4 sm:size-5" text-content hover:opacity-65 transition`}
          />
        </Link>
      </div>
      {seasonData.episodes.length === 0 ? (
        <EmptyListRow isCollapsed={isCollapsed}>
          <div className="flex flex-col justify-center items-center h-full">
            <p className="text-content">You're a bit too early</p>
          </div>
        </EmptyListRow>
      ) : (
        <>
          <HorizontalScrollableContainer
            isCollapsed={isCollapsed}
            data={seasonData}
            type={"episode"}
            scrollToRef={startingEpisodeRef}
            scrollTargetKey={`${selectedSeason}-${targetEpisodeNumber}`}
          >
            {seasonData.episodes.map((e) => (
              <div
                className="min-w-0"
                key={e.tmdbId}
                ref={
                  e.episodeNumber === targetEpisodeNumber
                    ? startingEpisodeRef
                    : null
                }
              >
                <EpisodeCard
                  mediaData={mediaData}
                  episodeItem={e}
                  historyItemId={historyItemId}
                  spoilerControls={spoilerControls}
                  isWatched={watchedEpisodesSet?.has(e.tmdbId)}
                  setHistorySidebarTarget={setHistorySidebarTarget}
                  showProgress={showProgress}
                />
              </div>
            ))}
          </HorizontalScrollableContainer>
        </>
      )}
    </section>
  );
}
