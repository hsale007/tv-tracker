import { FaBookmark, FaHeart } from "react-icons/fa";

export default function MediaCardActions({ listStatus, handleToggleList }) {
  const isWatchlist = listStatus["watchlist"];
  const isFavorite = listStatus["favorites"];
  return (
    <div className="absolute bottom-0 w-full bg-black/75 hidden justify-center  group-hover/card:flex group-focus-within/card:flex">
      <button
        className={`hover:${!isWatchlist && "fill-primary"} hover:${isWatchlist && "bg-white"}  flex justify-center w-full h-full py-2 cursor-pointer`}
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
        className={`hover:${!isFavorite && "fill-primary"} hover:${isFavorite && "bg-white"}  flex justify-center w-full h-full py-2 cursor-pointer`}
        onClick={() => handleToggleList("favorites")}
        title={isFavorite ? "Remove from watchlist" : "Add to watchlist"}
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
