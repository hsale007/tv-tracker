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
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
  isWatched,
  setHistorySidebarTarget,
  historyItemId,
  nextEpisodeId,
  nextEpisodeNumber,
  nextEpisodeSeasonNumber,
}) {
  const tmdbId = mediaData.tmdbId;

  const [isTruncatedAndHovered, setIsTruncatedAndHovered] = useState(false);
  const cardTitleRef = useRef(null);

  return (
    <div className="flex flex-col gap-2 min-w-0 snap-start relative">
      <div className="relative overflow-hidden">
        <Link
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
        >
          <MediaPoster
            posterUrl={episodeItem.stillPath}
            id={episodeItem.tmdbId}
            type="episodeCard"
            isUnblurred={isUnblurred(episodeItem.tmdbId)}
            setIsUnblurred={setIsUnblurred}
            hideSpoilers={hideSpoilers && !isWatched}
          />
          <p className="absolute bottom-1 left-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem]">
            {timeConverter(episodeItem.runtime)}
          </p>
          {episodeItem.tmdbId === nextEpisodeId && (
            <p className="absolute top-1 left-1 bg-background rounded-xl px-2 py-1 text-xs text-content font-medium tracking-wider truncate">
              Next Up
            </p>
          )}
        </Link>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex justify-between items-center min-w-0 flex-1">
          <Link
            className="flex flex-col text-[.93rem] min-w-0"
            state={{ scrollToTop: true }}
            to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
          >
            <p
              ref={cardTitleRef}
              onMouseEnter={(e) => {
                if (e.target.clientWidth < e.target.scrollWidth)
                  setIsTruncatedAndHovered(true);
              }}
              onMouseLeave={() => setIsTruncatedAndHovered(false)}
              className="text-content font-heading font-bold font-offset truncate text-lg"
            >
              {episodeItem.episodeNumber}. {episodeItem.title}
            </p>
            {isTruncatedAndHovered && (
              <Tooltip elem={cardTitleRef.current} label={episodeItem.title} />
            )}
            <p className="text-muted font-content font-offset truncate text-md -mt-1">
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
              nextEpisodeId == null ||
              nextEpisodeSeasonNumber > episodeItem.seasonNumber ||
              (nextEpisodeSeasonNumber === episodeItem.seasonNumber &&
                nextEpisodeNumber > episodeItem.episodeNumber),
            isReleased: isMediaReleased(episodeItem.airDate),
          }}
          isWatched={isWatched}
          nextEpisodeId={nextEpisodeId}
          nextEpisodeNumber={nextEpisodeNumber}
          nextEpisodeSeasonNumber={nextEpisodeSeasonNumber}
        />
      </div>
    </div>
  );
}
