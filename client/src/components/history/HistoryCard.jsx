import { getFinalDateForHistory, timeConverter } from "../../utils/converters";
import MediaCard from "../media/MediaCard/MediaCard";
import EpisodeHistoryAction from "./EpisodeHistoryAction";

export default function HistoryCard({ item, type }) {
  console.log({ item });

  const finalItem = {
    media: {
      type: item.media.type,
      posterPath: item.stillPath || item.media.backdropPath,
      tmdbId: item.media.tmdbId,
      title: item.media.title,
      releaseDate: item.media.type === "movie" ? item.media.releaseDate : null,
    },
  };

  const needPosterOverlay =
    (type === "next-up" && item.nextEpisodeRuntime) ||
    type === "recently-watched";

  return (
    <MediaCard
      listItem={finalItem}
      type={"history"}
      posterOverlay={
        needPosterOverlay && (
          <p className="absolute bottom-0 ml-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1">
            {type === "recently-watched"
              ? getFinalDateForHistory(item.watchedAt)
              : timeConverter(item.nextEpisodeRuntime)}
          </p>
        )
      }
    >
      {finalItem.media.type === "show" && (
        <div className="flex justify-between items-center gap-2">
          <p className="flex gap-0.5 items-center">
            <span>
              S
              {type === "next-up"
                ? item.nextEpisodeSeasonNumber
                : item.seasonNumber}
            </span>
            <span className="h-[3px] w-[3px] rounded-full bg-current" />
            <span>
              E
              {type === "next-up" ? item.nextEpisodeNumber : item.episodeNumber}
            </span>
          </p>
          <p>{item.title}</p>
          <EpisodeHistoryAction
            tmdbId={finalItem.tmdbId}
            episodeItem={{
              epiosdeNumber: item.nextEpisodeNumber,
              seasonNumber: item.nextEpisodeSeasonNumber,
              episodeTitle: item.nextEpisodeTitle,
            }}
            isWatched={false}
          />
        </div>
      )}
    </MediaCard>
  );
}
