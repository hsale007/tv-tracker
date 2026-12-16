import { FaBookmark, FaHeart } from "react-icons/fa";
import MediaActionButton from "../shared/MediaActionButton";

export default function MediaCardActions({
  mediaLibrary,
  handleToggle,
  mutatePending,
}) {
  const isWatchlist = mediaLibrary?.watchlist?.isInList;
  const isFavorite = mediaLibrary?.favorites?.isInList;

  return (
    <div
      className="absolute z-10 py-1.5 max-[40rem]:py-1 sm:py-0.5 bottom-0 w-full px-8 gap-8 bg-black/85 rounded-b-xl [@media(hover:hover)_and_(pointer:fine)]:opacity-0 
    flex justify-around group-hover/card:opacity-100 group-focus-within/card:opacity-100"
    >
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
        disabled={mediaLibrary !== null && mediaLibrary?.watchlist == null}
      >
        <FaBookmark
          className={` ${isWatchlist ? "fill-primary" : "fill-white"} size-3 max-[40rem]:size-3.5 sm:size-4 `}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("favorites")}
        disabled={mediaLibrary !== null && mediaLibrary.favorites == null}
      >
        <FaHeart
          className={`${isFavorite ? "fill-primary" : "fill-white"} size-3 max-[40rem]:size-3.5 sm:size-4`}
        />
      </MediaActionButton>
    </div>
  );
}
