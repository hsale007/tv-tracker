import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";

export default function MediaItemActions({
  mediaLists,
  handleToggleList,
  trailer,
  mutatePending,
  title,
}) {
  const isWatchlist = mediaLists.find((list) => list.slug === "watchlist");
  const isFavorite = mediaLists.find((list) => list.slug === "favorites");
  return (
    <div className="bg-black/50 min-w-max w-3xs justify-around flex py-4 rounded-2xl group-hover/card:flex">
      <button
        disabled={mutatePending}
        className={`hover:${!isWatchlist && "fill-primary"} hover:${isWatchlist && "bg-white"} py-2 ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggleList("watchlist")}
        title={
          isWatchlist
            ? `Remove "${title}" from Watchlist`
            : `Add "${title}" to Watchlist`
        }
      >
        {isWatchlist ? (
          <FaBookmark size={28} className="fill-primary" />
        ) : (
          <FaBookmark size={28} fill="white" className="hover:fill-primary" />
        )}
      </button>

      <button
        disabled={mutatePending}
        className={`hover:${!isFavorite && "fill-primary"} hover:${isFavorite && "bg-white"}py-2 ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggleList("favorites")}
        title={
          isFavorite
            ? `Remove "${title}" from Favorites`
            : `Add "${title}" to Favorites`
        }
      >
        {isFavorite ? (
          <FaHeart size={28} className="fill-primary" />
        ) : (
          <FaHeart size={28} fill="white" className="hover:fill-primary" />
        )}
      </button>

      {trailer && <TrailerButton trailer={trailer} />}
    </div>
  );
}
