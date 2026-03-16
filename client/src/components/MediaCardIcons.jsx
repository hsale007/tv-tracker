import { FaBookmark, FaHeart } from "react-icons/fa";

export default function MediaCardIcons({ listStatus, handleToggleList }) {
  const isWatchlist = listStatus["watchlist"];
  const isFavorite = listStatus["favorites"];
  return (
    <div className="absolute bottom-0 w-full bg-black/50 hidden justify-center  group-hover/card:flex">
      <button
        className={`hover:${!isWatchlist && "bg-red-600"} hover:${isWatchlist && "bg-white"}  flex justify-center w-full h-full py-2 cursor-pointer`}
        onClick={() => handleToggleList("watchlist")}
        title={isWatchlist ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isWatchlist ? (
          <FaBookmark size={16} className="fill-red-900" />
        ) : (
          <FaBookmark size={16} fill="white" className="hover:fill-red-900" />
        )}
      </button>

      <button
        className={`hover:${!isFavorite && "bg-red-600"} hover:${isFavorite && "bg-white"}  flex justify-center w-full h-full py-2 cursor-pointer`}
        onClick={() => handleToggleList("favorites")}
        title={isFavorite ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isFavorite ? (
          <FaHeart size={16} className="fill-red-900" />
        ) : (
          <FaHeart size={16} fill="white" className="hover:fill-red-900" />
        )}
      </button>
    </div>
  );
}
