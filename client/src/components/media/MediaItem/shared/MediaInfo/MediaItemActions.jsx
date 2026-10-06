import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";

export default function MediaItemActions({
  mediaLists,
  handleToggle,
  trailer,
  mutatePending,
  title,
}) {
  const isWatchlist = mediaLists?.has("watchlist");
  const isFavorite = mediaLists?.has("favorites");
  return (
    <div className="bg-black/50 w-3xs justify-around flex py-2 rounded-3xl mt-10">
      <button
        disabled={mutatePending}
        className={`hover:bg-white/20 p-3 rounded-xl ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggle("watchlist")}
        title={
          isWatchlist
            ? `Remove "${title}" from Watchlist`
            : `Add "${title}" to Watchlist`
        }
      >
        <FaBookmark
          size={28}
          className={`${isWatchlist ? "fill-primary" : "fill-white"}`}
        />
      </button>

      <button
        disabled={mutatePending}
        className={`hover:bg-white/20 p-3 rounded-xl ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggle("favorites")}
        title={
          isFavorite
            ? `Remove "${title}" from Favorites`
            : `Add "${title}" to Favorites`
        }
      >
        <FaHeart
          size={30}
          className={`${isFavorite ? "fill-primary" : "fill-white"}`}
        />
      </button>

      {trailer && <TrailerButton trailer={trailer} />}
    </div>
  );
}
