import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { IoCheckmarkSharp } from "react-icons/io5";
import MediaActionButton from "../../../shared/MediaActionButton";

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
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
      >
        <IoCheckmarkSharp color="white" size={42} />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
      >
        <FaBookmark
          size={28}
          className={`${isWatchlist ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("favorites")}
      >
        <FaHeart
          size={30}
          className={`${isFavorite ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>

      {trailer && <TrailerButton trailer={trailer} />}
    </div>
  );
}
