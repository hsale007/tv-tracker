import MediaCard from "../media/MediaCard/MediaCard";
import { GoDotFill } from "react-icons/go";

export default function HistoryCard({ item }) {
  console.log(item);
  const finalItem = {
    media: {
      type: item.media.type,
      posterPath: item.stillPath || item.media.backdropPath,
      tmdbId: item.media.tmdbId,
      title: item.media.title,
      releaseDate: item.media.type === "movie" ? item.media.releaseDate : null,
    },
  };
  return (
    <MediaCard item={finalItem} type={"history"}>
      {finalItem.media.type === "show" && (
        <div className="flex gap-2">
          <p className="flex gap-0.5 items-center">
            <span>S{item.seasonNumber}</span>
            <span className="h-[3px] w-[3px] rounded-full bg-current" />
            <span>E{item.episodeNumber}</span>
          </p>
          <p> {item.title}</p>
        </div>
      )}
    </MediaCard>
  );
}
