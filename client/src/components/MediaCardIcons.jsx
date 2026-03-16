import { FaBookmark, FaHeart } from "react-icons/fa";

export default function MediaCardIcons({ isWatched, handleToggleWatchlist }) {
  return (
    <div className="absolute bottom-0 w-full bg-black/50 hidden justify-center  group-hover/card:flex">
      <button
        className={`hover:${!isWatched && "bg-red-600"} hover:${isWatched && "bg-white"}  flex justify-center w-full h-full py-2 cursor-pointer`}
        onClick={handleToggleWatchlist}
        title={isWatched ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isWatched ? (
          <FaBookmark size={16} className="fill-red-900" />
        ) : (
          <FaBookmark size={16} fill="white" className="hover:fill-red-900" />
        )}
      </button>
      <span className="w-full flex justify-center py-2">
        <FaHeart size={16} className="hover:fill-red-900" />
      </span>
    </div>
  );
}
