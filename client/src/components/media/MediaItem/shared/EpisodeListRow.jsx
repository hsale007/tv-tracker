import { useState } from "react";
import { FaChevronCircleDown, FaChevronCircleRight } from "react-icons/fa";
import useCollapsibleState from "../../../../hooks/useCollapsibleState";
import { useRef } from "react";
import HorizontalScrollableContainer from "../../../shared/HorizontalScrollableContainer";
import SeasonDropdown from "./SeasonDropdown";
import { Link } from "react-router";
import EpisodeCard from "./EpisodeCard";
import {
  useGetHistoryItem,
  useGetWatchedEpisodes,
} from "../../../../hooks/useUserHistory";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import EmptyUserList from "../../../shared/EmptyUserList";
import EmptyListRow from "../../../shared/EmptyListRow";

export default function EpisodeListRow({
  mediaData,
  season,
  slug,
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
  historyItemId,
  setHistorySidebarTarget,
}) {
  const startingEpisodeRef = useRef(null);
  const mediaHistory = useGetHistoryItem(historyItemId);

  const [selectedSeason, setSelectedSeason] = useState(null);

  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    slug,
    "episodes",
  );

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const historyItem = mediaHistory.data?.data?.historyItem;
  const watchedEpisodes = historyItem?.watchItems;
  const showProgress = historyItem?.showProgress ?? {};

  let watchedEpisodesSet;
  if (watchedEpisodes)
    watchedEpisodesSet = new Set(watchedEpisodes.map((e) => e.episodeId));

  if (isCollapsed === null) return null;

  const { nextEpisodeSeasonNumber, nextEpisodeNumber } = showProgress;

  const currSeason = selectedSeason ?? (nextEpisodeSeasonNumber || season || 1);

  const seasonData = mediaData.seasons.find(
    (s) => s.seasonNumber === currSeason,
  );

  console.log(seasonData);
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
          currSeason={currSeason}
          setSelectedSeason={setSelectedSeason}
          isCollapsed={isCollapsed}
          toggleCollapsed={toggleCollapsed}
        />
        <Link
          className={`${selectedSeason === season ? "pointer-events-none" : "cursor-pointer"}`}
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${slug}/season/${selectedSeason}`}
        >
          <FaChevronCircleRight
            size={20}
            className={`${selectedSeason === season ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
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
                e.episodeNumber === nextEpisodeNumber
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
              />
            </div>
          ))}
        </HorizontalScrollableContainer>
      )}
    </section>
  );
}
