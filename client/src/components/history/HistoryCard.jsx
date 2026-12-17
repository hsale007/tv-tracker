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

  console.log({ item });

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
          <p className="absolute bottom-0 ml-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1">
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
            className="flex items-center gap-2 justify-center w-64 text-muted text-sm"
          >
            {type === "nextUp" || finalItem.media.type === "show" ? (
              <>
                {isTruncated && (
                  <Tooltip
                    elem={cardTitleRef.current}
                    label={
                      type === "nextUp" ? item.nextEpisodeTitle : item.title
                    }
                  />
                )}
                <div className="flex justify-center items-center gap-0.5">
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
