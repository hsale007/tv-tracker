import { Link } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import { convertDate, timeConverter } from "../../../../utils/converters";
import { useState, useRef } from "react";
import { generateSlug } from "../../../../utils/generateSlug";
import Tooltip from "../../../shared/Tooltip";
import EpisodeHistoryAction from "../../../history/EpisodeHistoryAction";
import { isMediaReleased } from "../../../../utils/mediaUtils";

export default function EpisodeCard({
  mediaData,
  episodeItem,
  spoilerControls,
  showProgress,
  isWatched,
  setHistorySidebarTarget,
  historyItemId,
}) {
  const { isUnblurred, hideSpoilers, setIsUnblurred } = spoilerControls;
  const { nextEpisodeSeasonNumber, nextEpisodeNumber, nextEpisodeId } =
    showProgress || {};
  const { tmdbId, type, title } = mediaData;

  const [isTruncatedAndHovered, setIsTruncatedAndHovered] = useState(false);
  const cardTitleRef = useRef(null);

  return (
    <div className="flex flex-col gap-2 min-w-0 snap-start relative">
      <div className="relative overflow-hidden">
        <Link
          state={{ scrollToTop: true }}
          to={`/${type}/${generateSlug(title, tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
        >
          <MediaPoster
            posterUrl={episodeItem.stillPath}
            id={episodeItem.tmdbId}
            type="episodeCard"
            isUnblurred={isUnblurred(episodeItem.tmdbId)}
            setIsUnblurred={setIsUnblurred}
            hideSpoilers={hideSpoilers && !isWatched}
          />
          <p className="absolute bottom-1 left-1 bg-background rounded-xl px-2 py-1 font-content text-content text-[10px] lg:text-xs">
            {timeConverter(episodeItem.runtime)}
          </p>
          {episodeItem.tmdbId === nextEpisodeId && (
            <p className="absolute top-1 left-1 bg-background rounded-xl px-2 py-1 text-[10px] lg:text-xs text-content font-medium tracking-wider truncate">
              Next Up
            </p>
          )}
        </Link>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex justify-between items-center min-w-0 flex-1">
          <Link
            className="flex flex-col gap-0.5 min-w-0"
            state={{ scrollToTop: true }}
            to={`/${type}/${generateSlug(title, tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
          >
            <h3
              ref={cardTitleRef}
              onMouseEnter={(e) => {
                if (e.target.clientWidth < e.target.scrollWidth)
                  setIsTruncatedAndHovered(true);
              }}
              onMouseLeave={() => setIsTruncatedAndHovered(false)}
              className="text-content font-heading font-bold truncate text-sm lg:text-base"
            >
              {episodeItem.episodeNumber}. {episodeItem.title}
            </h3>
            {isTruncatedAndHovered && (
              <Tooltip targetRef={cardTitleRef} label={episodeItem.title} />
            )}
            <p className="text-muted text-xs lg:text-sm truncate -mt-1">
              {convertDate(episodeItem.airDate)}
            </p>
          </Link>
        </div>
        <EpisodeHistoryAction
          tmdbId={tmdbId}
          episodeItem={episodeItem}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
          historyState={{
            isWatched,
            isWatchedUntilHere:
              showProgress &&
              (nextEpisodeId == null ||
                nextEpisodeSeasonNumber > episodeItem.seasonNumber ||
                (nextEpisodeSeasonNumber === episodeItem.seasonNumber &&
                  nextEpisodeNumber > episodeItem.episodeNumber)),
            isReleased: isMediaReleased(episodeItem.airDate),
          }}
          isWatched={isWatched}
        />
      </div>
    </div>
  );
}
