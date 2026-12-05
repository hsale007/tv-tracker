import { PiFilmReel } from "react-icons/pi";
import { getFinalDateForHistory, timeConverter } from "../../utils/converters";
import { generateSlug } from "../../utils/generateSlug";
import MediaCard from "../media/MediaCard/MediaCard";
import MediaCardInfo from "../media/MediaCard/MediaCardInfo";
import EpisodeHistoryAction from "./EpisodeHistoryAction";

export default function HistoryCard({ item, type }) {
  console.log({ item });

  const finalItem = {
    media: {
      type: item.media.type,
      posterPath: item.stillPath || item.media.backdropPath,
      tmdbId: item.media.tmdbId,
      title: item.media.title,
      releaseDate: item.media.releaseDate,
    },
  };

  const needPosterOverlay =
    (type === "next-up" && item.nextEpisodeRuntime) ||
    type === "recently-watched";

  const seasonNumber =
    type === "next-up" ? item.nextEpisodeSeasonNumber : item.seasonNumber;

  const episodeNumber =
    type === "next-up" ? item.nextEpisodeNumber : item.episodeNumber;

  const toLink =
    type === "next-up" || finalItem.media.type === "show"
      ? `/${finalItem.media.type}/${generateSlug(finalItem.media.title, finalItem.media.tmdbId)}/season/${seasonNumber}/episode/${episodeNumber}`
      : `/${finalItem.media.type}/${generateSlug(finalItem.media.title, finalItem.media.tmdbId)}`;

  console.log(toLink);

  return (
    <MediaCard
      to={toLink}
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
      info={
        <MediaCardInfo
          title={finalItem.media.title}
          to={toLink}
          actions={
            type === "next-up" && (
              <EpisodeHistoryAction
                tmdbId={finalItem.tmdbId}
                episodeItem={{
                  epiosdeNumber: item.nextEpisodeNumber,
                  seasonNumber: item.nextEpisodeSeasonNumber,
                  episodeTitle: item.nextEpisodeTitle,
                }}
                isWatched={false}
              />
            )
          }
        >
          <div className="flex items-center gap-2 justify-center text-muted text-sm">
            {type === "next-up" || finalItem.media.type === "show" ? (
              <>
                <p className="flex gap-0.5 items-center text-muted">
                  <span>S{seasonNumber}</span>
                  <span className="h-[3px] w-[3px] rounded-full bg-current" />
                  <span>E{episodeNumber}</span>
                </p>
                <span>
                  {type === "next-up" ? item.nextEpisodeTitle : item.title}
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
