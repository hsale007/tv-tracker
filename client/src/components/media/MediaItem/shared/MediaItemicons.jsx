import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";

export default function MediaItemIcons({
  mediaLists,
  handleToggleList,
  trailer,
  mutatePending,
}) {
  const isWatchlist = mediaLists.find((list) => list.slug === "watchlist");
  const isFavorite = mediaLists.find((list) => list.slug === "favorites");
  console.log(mutatePending);
  return (
    <div className="bg-black/50 min-w-max w-3xs justify-around flex py-4 rounded-2xl group-hover/card:flex">
      <button
        disabled={mutatePending}
        className={`hover:${!isWatchlist && "fill-primary"} hover:${isWatchlist && "bg-white"} py-2 ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggleList("watchlist")}
        title={isWatchlist ? "Remove from watchlist" : "Add to watchlist"}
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
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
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
