import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { FaCheck } from "react-icons/fa6";
import MediaActionButton from "../../../shared/MediaActionButton";

export default function MediaItemActions({
  mediaLists,
  handleToggle,
  trailer,
  mutatePending,
  title,
}) {
  console.log(mediaLists);
  const isWatchlist = mediaLists?.["watchlist"];
  const isFavorite = mediaLists?.["favorite"];
  const isWatched = mediaLists?.["history"]?.inHistory;
  const isCompleted =
    isWatched && mediaLists["history"]?.status === "completed";
  return (
    <div className="bg-black/50 w-sm flex py-4 gap-6 px-6 rounded-3xl mt-auto">
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
      >
        <FaCheck
          size={36}
          className={`${isWatched && isCompleted ? "fill-branding" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
      >
        <FaBookmark
          size={28}
          className={`${isWatchlist ? "fill-branding" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("favorites")}
      >
        <FaHeart
          size={30}
          className={`${isFavorite ? "fill-branding" : "fill-white"}`}
        />
      </MediaActionButton>

      {trailer && <TrailerButton trailer={trailer} />}
    </div>
  );
}
