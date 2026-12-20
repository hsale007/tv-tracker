import { PiFilmReel } from "react-icons/pi";
import { GoDotFill } from "react-icons/go";
import { getFinalDateForHistory, timeConverter } from "../../utils/converters";
import { generateSlug } from "../../utils/generateSlug";
import MediaCard from "../media/MediaCard/MediaCard";
import MediaCardInfo from "../media/MediaCard/MediaCardInfo";
import EpisodeHistoryAction from "./EpisodeHistoryAction";
import RecentlyWatchedHistoryActions from "./RecentlyWatchedHistoryActions";
import { useGetMediaLibrary } from "../../hooks/useUserLibrary";
import { useRef, useState } from "react";
import Tooltip from "../shared/Tooltip";

export default function HistoryCard({ item, type }) {
  const [isTruncated, setIsTruncated] = useState(false);
  const cardTitleRef = useRef(null);
  const finalItem = {
    media: {
      type: item.media.type,
      posterPath:
        item.nextEpisodeStillPath ?? item.stillPath ?? item.media.backdropPath,
      tmdbId: item.media.tmdbId,
      title: item.media.title,
      releaseDate: item.media.releaseDate,
    },
  };

  const needPosterDetailOverlay =
    (type === "nextUp" && item.nextEpisodeRuntime) ||
    type === "recentlyWatched";

  const seasonNumber =
    type === "nextUp" ? item.nextEpisodeSeasonNumber : item.seasonNumber;

  const episodeNumber =
    type === "nextUp" ? item.nextEpisodeNumber : item.episodeNumber;

  const toLink =
    type === "nextUp" || finalItem.media.type === "show"
      ? `/${finalItem.media.type}/${generateSlug(finalItem.media.title, finalItem.media.tmdbId)}/season/${seasonNumber}/episode/${episodeNumber}`
      : `/${finalItem.media.type}/${generateSlug(finalItem.media.title, finalItem.media.tmdbId)}`;

  const mediaLibrary = useGetMediaLibrary({
    mediaType: finalItem.media.type,
    tmdbId: finalItem.media.tmdbId,
  });

  const historyItemId = mediaLibrary?.history?.id;

  const actions =
    type === "nextUp" ? (
      <EpisodeHistoryAction
        tmdbId={finalItem.media.tmdbId}
        episodeItem={{
          episodeNumber: item.nextEpisodeNumber,
          seasonNumber: item.nextEpisodeSeasonNumber,
          title: item.nextEpisodeTitle,
          episodeId: item.nextEpisodeId,
        }}
        includeWatchedUntilHere={false}
        isWatched={type === "nextUp" ? false : true}
        historyState={{
          isWatched: type === "nextUp" ? false : true,
          isReleased: true,
          isWatchedUntilHere: false,
        }}
      />
    ) : (
      <RecentlyWatchedHistoryActions
        historyItemId={historyItemId}
        item={item}
      />
    );

  return (
    <MediaCard
      to={toLink}
      listItem={finalItem}
      type={"history"}
      posterOverlay={
        needPosterDetailOverlay && (
          <p>
            {type === "recentlyWatched"
              ? getFinalDateForHistory(item.watchedAt)
              : timeConverter(item.nextEpisodeRuntime)}
          </p>
        )
      }
      info={
        <MediaCardInfo
          title={finalItem.media.title}
          to={toLink}
          actions={actions}
        >
          <div
            ref={cardTitleRef}
            className="flex items-center gap-0.5 sm:gap-1 justify-center"
          >
            {type === "nextUp" || finalItem.media.type === "show" ? (
              <>
                {isTruncated && (
                  <Tooltip
                    targetRef={cardTitleRef}
                    label={
                      type === "nextUp" ? item.nextEpisodeTitle : item.title
                    }
                  />
                )}
                <div className="flex justify-center items-center gap-[1px]">
                  <span>S{seasonNumber}</span>
                  <GoDotFill className="size-1 sm:size-1.5" />
                  <span>E{episodeNumber}</span>
                </div>
                <span
                  className="min-w-0 truncate"
                  onMouseEnter={(e) => {
                    if (e.target.clientWidth < e.target.scrollWidth)
                      setIsTruncated(true);
                  }}
                  onMouseLeave={() => setIsTruncated(false)}
                >
                  {type === "nextUp" ? item.nextEpisodeTitle : item.title}
                </span>
              </>
            ) : (
              <p className="flex gap-1 items-center">
                <span>
                  <PiFilmReel />
                </span>
                {new Date(finalItem.media.releaseDate).getFullYear()}
              </p>
            )}
          </div>
        </MediaCardInfo>
      }
    />
  );
}
