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
  seasonNumber,
  episodeNumber,
  slug,
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
  historyItemId,
  setHistorySidebarTarget,
  showProgress,
  watchedEpisodesSet,
}) {
  const { nextEpisodeSeasonNumber, nextEpisodeNumber, nextEpisodeId } =
    showProgress || {};

  const startingEpisodeRef = useRef(null);
  const hasUserSelectedSeason = useRef(null);

  const [selectedSeason, setSelectedSeason] = useState(
    seasonNumber || nextEpisodeSeasonNumber || 1,
  );

  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    slug,
    "episodes",
  );

  if (isCollapsed === null) return null;

  const seasonData = mediaData.seasons.find(
    (s) => s.seasonNumber === selectedSeason,
  );
  const targetEpisodeNumber =
    hasUserSelectedSeason.current || seasonNumber != null
      ? (episodeNumber ?? 1)
      : nextEpisodeNumber;

  console.log({ episodeNumber, targetEpisodeNumber, startingEpisodeRef });
  return (
    <section className="flex flex-col gap-2 group/row ">
      <div className="flex gap-3 w-full items-center ml-5">
        <button
          onClick={toggleCollapsed}
          className={`text-content font-heading text-2xl transition-all ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
        >
          <FaChevronCircleDown size={20} />
        </button>
        <SeasonDropdown
          seasons={mediaData.seasons.map(({ seasonNumber }) => seasonNumber)}
          selectedSeason={selectedSeason}
          setSelectedSeason={(seasonNumber) => {
            setSelectedSeason(seasonNumber);
            hasUserSelectedSeason.current = true;
          }}
          isCollapsed={isCollapsed}
          toggleCollapsed={toggleCollapsed}
        />
        <Link
          className={`${selectedSeason === seasonNumber ? "pointer-events-none" : "cursor-pointer"}`}
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${slug}/season/${selectedSeason}`}
        >
          <FaChevronCircleRight
            size={20}
            className={`${selectedSeason === seasonNumber ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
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
            scrollTargetKey={`${selectedSeason}-${episodeNumber}`}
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
                  isUnblurred={isUnblurred}
                  setIsUnblurred={setIsUnblurred}
                  hideSpoilers={hideSpoilers}
                  isWatched={watchedEpisodesSet?.has(e.tmdbId)}
                  setHistorySidebarTarget={setHistorySidebarTarget}
                  nextEpisodeId={nextEpisodeId}
                  nextEpisodeNumber={nextEpisodeNumber}
                  nextEpisodeSeasonNumber={nextEpisodeSeasonNumber}
                />
              </div>
            ))}
          </HorizontalScrollableContainer>
        </>
      )}
    </section>
  );
}
