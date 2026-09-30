import { FaBookmark, FaHeart } from "react-icons/fa";

export default function MediaCardActions({
  mediaLists,
  handleToggleList,
  mutatePending,
}) {
  const isWatchlist = mediaLists.find((list) => list.slug === "watchlist");
  const isFavorite = mediaLists.find((list) => list.slug === "favorites");

  return (
    <div className="absolute bottom-0 w-full bg-black/75 hidden justify-center  group-hover/card:flex group-focus-within/card:flex">
      <button
        disabled={mutatePending}
        className={`hover:${!isWatchlist && "fill-primary"} hover:${isWatchlist && "bg-white"}  flex justify-center w-full h-full py-2 ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggleList("watchlist")}
        title={isWatchlist ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isWatchlist ? (
          <FaBookmark size={16} className="fill-primary" />
        ) : (
          <FaBookmark size={16} fill="white" className="hover:fill-primary" />
        )}
      </button>

      <button
        disabled={mutatePending}
        className={`hover:${!isFavorite && "fill-primary"} hover:${isFavorite && "bg-white"}  flex justify-center w-full h-full py-2 ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => handleToggleList("favorites")}
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        {isFavorite ? (
          <FaHeart size={16} className="fill-primary" />
        ) : (
          <FaHeart size={16} fill="white" className="hover:fill-primary" />
        )}
      </button>
    </div>
  );
}
