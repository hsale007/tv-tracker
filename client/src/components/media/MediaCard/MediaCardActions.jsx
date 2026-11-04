import { FaBookmark, FaHeart } from "react-icons/fa";
import MediaActionButton from "../shared/MediaActionButton";

export default function MediaCardActions({
  mediaLists,
  handleToggle,
  mutatePending,
}) {
  const isWatchlist = mediaLists?.has("watchlist");
  const isFavorite = mediaLists?.has("favorites");

  return (
    <div className="absolute bottom-0 w-full py-2 px-8 gap-8 bg-black/75 hidden justify-center  group-hover/card:flex group-focus-within/card:flex">
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
      >
        <FaBookmark
          size={16}
          className={`${isWatchlist ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("favorites")}
      >
        <FaHeart
          size={16}
          className={`${isWatchlist ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
    </div>
  );
}
