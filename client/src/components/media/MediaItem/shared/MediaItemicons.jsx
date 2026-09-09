import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";

export default function MediaItemIcons({
  listStatus,
  handleToggleList,
  trailer,
}) {
  const isWatchlist = listStatus["watchlist"];
  const isFavorite = listStatus["favorites"];
  return (
    <div className="bg-black/50 min-w-max w-3xs justify-around flex py-4 rounded-2xl group-hover/card:flex">
      <button
        className={`hover:${!isWatchlist && "fill-primary"} hover:${isWatchlist && "bg-white"} py-2 cursor-pointer`}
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
        className={`hover:${!isFavorite && "fill-primary"} hover:${isFavorite && "bg-white"}py-2 cursor-pointer`}
        onClick={() => handleToggleList("favorites")}
        title={isFavorite ? "Remove from watchlist" : "Add to watchlist"}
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
