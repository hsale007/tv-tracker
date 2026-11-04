import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { IoCheckmarkSharp } from "react-icons/io5";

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
    <div className="bg-black/50 w-sm flex py-4 gap-6 px-6 rounded-3xl mt-auto">
      <button
        className={`hover:bg-white/20 rounded-2xl ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"} flex-1 flex justify-center items-center`}
      >
        <IoCheckmarkSharp color="white" size={42} />
      </button>

      <button
        disabled={mutatePending}
        className={`hover:bg-white/20 rounded-xl ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"} flex-1 flex justify-center items-center`}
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
        className={`hover:bg-white/20 rounded-xl ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"} flex-1 flex justify-center items-center`}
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
