import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { FaCheck } from "react-icons/fa6";
import MediaActionButton from "../../../shared/MediaActionButton";
import { FaCheckDouble } from "react-icons/fa6";
import ConfirmDialogModal from "../../../../shared/ConfirmDialogModal";
import { useState } from "react";
import { useAddMediaToHistory } from "../../../../../hooks/useToggleHistory";

export default function MediaItemActions({
  mediaLists,
  handleToggle,
  trailer,
  mutatePending,
  actionType,
  title,
}) {
  const addMedia = useAddMediaToHistory();
  const confirmDialogOptions = {
    movie: {
      title: "Mark movie as watched?",
      message: `Are you sure you want to mark "${title}" as watched?`,
    },
  };
  const dialogOption = confirmDialogOptions[actionType];
  console.log(mediaLists);
  const [waitingForConfirmaiton, setWaitingForConfirmation] = useState(false);
  const isWatchlist = mediaLists?.["watchlist"];
  const isFavorite = mediaLists?.["favorite"];
  const isWatched = mediaLists?.["history"]?.inHistory;
  const isCompleted =
    isWatched && mediaLists["history"]?.status === "completed";
  return (
    <div className="bg-black/50 w-sm flex py-4 gap-6 px-6 rounded-3xl mt-auto">
      {waitingForConfirmaiton && (
        <ConfirmDialogModal
          closeModal={() => setWaitingForConfirmation(false)}
          title={dialogOption.title}
          message={dialogOption.message}
          onConfirm={addMedia.mutate}
        />
      )}
      <MediaActionButton
        mutatePending={mutatePending}
        onClickFunc={() => {
          setWaitingForConfirmation(true);
        }}
      >
        {isWatched && isCompleted ? (
          <FaCheckDouble size={36} className="fill-branding w-full" />
        ) : (
          <FaCheck
            size={36}
            className={`${isWatched ? "fill-branding" : "fill-white"}`}
          />
        )}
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
