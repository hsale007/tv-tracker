import { PiFilmReel } from "react-icons/pi";
import { getFinalDateForHistory, timeConverter } from "../../utils/converters";
import { generateSlug } from "../../utils/generateSlug";
import MediaCard from "../media/MediaCard/MediaCard";
import MediaCardInfo from "../media/MediaCard/MediaCardInfo";
import EpisodeHistoryAction from "./EpisodeHistoryAction";
import RecentlyWatchedHistoryActions from "./RecentlyWatchedHistoryActions";
import { useGetMediaLibrary } from "../../hooks/useUserLibrary";

export default function HistoryCard({ item, type }) {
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
          episodeTitle: item.nextEpisodeTitle,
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
          <div className="flex items-center gap-2 justify-center text-muted text-sm">
            {type === "nextUp" || finalItem.media.type === "show" ? (
              <>
                <p className="flex gap-0.5 items-center text-muted">
                  <span>S{seasonNumber}</span>
                  <span className="h-[3px] w-[3px] rounded-full bg-current" />
                  <span>E{episodeNumber}</span>
                </p>
                <span>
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
