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
    <div className="absolute md:py-1 bottom-0 w-full px-8 gap-8 bg-black/75 hidden justify-center group-hover/card:flex group-focus-within/card:flex">
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
        disabled={mediaLibrary !== null && mediaLibrary?.watchlist == null}
      >
        <FaBookmark
          size={16}
          className={`${isWatchlist ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("favorites")}
        disabled={mediaLibrary !== null && mediaLibrary.favorites == null}
      >
        <FaHeart
          size={16}
          className={`${isFavorite ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
    </div>
  );
}
