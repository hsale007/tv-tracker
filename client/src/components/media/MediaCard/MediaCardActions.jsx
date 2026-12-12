import { FaBookmark, FaHeart } from "react-icons/fa";
import MediaActionButton from "../shared/MediaActionButton";

export default function MediaCardActions({
  mediaLibrary,
  handleToggle,
  mutatePending,
}) {
  const isWatchlist = mediaLibrary?.watchlist?.isInList;
  const isFavorite = mediaLibrary?.favorites?.isInList;
  const areListActionsDisabled = mediaLibrary === null;

  return (
    <div className="absolute bottom-0 w-full py-2 px-8 gap-8 bg-black/75 hidden justify-center  group-hover/card:flex group-focus-within/card:flex">
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("watchlist")}
        disabled={areListActionsDisabled}
      >
        <FaBookmark
          size={16}
          className={`${isWatchlist ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => handleToggle("favorites")}
        disabled={areListActionsDisabled}
      >
        <FaHeart
          size={16}
          className={`${isFavorite ? "fill-primary" : "fill-white"}`}
        />
      </MediaActionButton>
    </div>
  );
}
