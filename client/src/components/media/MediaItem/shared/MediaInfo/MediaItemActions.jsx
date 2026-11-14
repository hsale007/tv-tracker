import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { FaCheck } from "react-icons/fa6";
import MediaActionButton from "../../../shared/MediaActionButton";
import { FaCheckDouble } from "react-icons/fa6";
import ConfirmDialogModal from "../../../../shared/ConfirmDialogModal";
import { useState } from "react";
import {
  useAddMediaToHistory,
  useAddSeasonToHistory,
  useRemoveMediaFromHistory,
  useRemoveSeasonFromHistory,
} from "../../../../../hooks/useToggleHistory";
import useListItemToggleHandler from "../../../../../hooks/useToggleUserListItem";

export default function MediaItemActions({
  title,
  mediaLists,
  tmdbId,
  actionType,
  trailer,
  releaseDate,
  seasonNumber,
}) {
  const {
    handleListItemToggle,
    isPending: listItemToggleIsPending,
    isError,
    error,
  } = useListItemToggleHandler(mediaLists !== null);

  const [waitingForConfirmaiton, setWaitingForConfirmation] = useState(false);
  const addMedia = useAddMediaToHistory();
  const addSeason = useAddSeasonToHistory();

  const removeMedia = useRemoveMediaFromHistory();
  const removeSeason = useRemoveSeasonFromHistory();

  const isWatchlist = mediaLists?.["watchlist"];
  const isFavorite = mediaLists?.["favorites"];
  const isWatched = mediaLists?.["history"]?.inHistory;
  const isCompleted =
    isWatched && mediaLists["history"]?.status === "completed";
  const isReleased = releaseDate ? new Date(releaseDate) <= new Date() : true;

  const confirmDialogOptions = {
    movie: !isWatched
      ? {
          title: "Mark movie as watched?",
          message: `Are you sure you want to mark "${title}" as watched?`,
        }
      : {
          title: "Remove movie from history?",
          message: `All watches of "${title}" will be remove. This action can't be undone.`,
        },
    show: !isWatched
      ? {
          title: "Mark show as watched?",
          message: `Are you sure you want to mark all unwatched episodes of "${title}" as watched?`,
        }
      : {
          title: "Remove show from history?",
          message: `All episode watche of "${title}" will be removed. This action can't be undone.`,
        },
    season: !isWatched
      ? {
          title: "Mark season as watched?",
          message: `Are you sure you want to mark all unwatched episodes of "${title}" Season ${seasonNumber} as watched?`,
        }
      : {
          title: "Remove season from history?",
          message: `All episodes watches of "${title}" Season ${seasonNumber} will be removed. This action can't be undone.`,
        },
  };
  const dialogOption = confirmDialogOptions[actionType];

  let handleConfirm;

  switch (actionType) {
    case "movie":
    case "show":
      if (!isWatched)
        handleConfirm = (dateInfo) =>
          addMedia.mutate({ type: actionType, tmdbId, dateInfo });
      else
        handleConfirm = () => removeMedia.mutate({ type: actionType, tmdbId });
      break;
    case "season":
      if (!isWatched)
        handleConfirm = (dateInfo) => {
          console.log(tmdbId, seasonNumber);
          addSeason.mutate({ tmdbId, seasonNumber, dateInfo });
        };
      else handleConfirm = () => removeSeason.mutate({ tmdbId, seasonNumber });
  }

  return (
    <div className="bg-black/50 w-sm flex py-4 gap-6 px-6 rounded-3xl mt-auto">
      {waitingForConfirmaiton && (
        <ConfirmDialogModal
          closeModal={() => setWaitingForConfirmation(false)}
          title={dialogOption.title}
          message={dialogOption.message}
          action={isWatched ? "remove" : "add"}
          onConfirm={handleConfirm}
        />
      )}
      <MediaActionButton
        disabled={!isReleased}
        listItemToggleIsPending={listItemToggleIsPending}
        toolTip={
          isReleased
            ? !isWatched
              ? `Add ${title} to history`
              : `Remove ${title} to history`
            : `${title} has not released yet`
        }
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
        listItemToggleIsPending={listItemToggleIsPending}
        toolTip={`Add ${title} to watchlist`}
        onClickFunc={() =>
          handleListItemToggle(
            actionType === "movie" ? "movie" : "show",
            tmdbId,
            isWatchlist,
            "watchlist",
          )
        }
      >
        <FaBookmark
          size={28}
          className={`${isWatchlist ? "fill-branding" : "fill-white"}`}
        />
      </MediaActionButton>
      <MediaActionButton
        listItemToggleIsPending={listItemToggleIsPending}
        toolTip={`Add ${title} to favorites`}
        onClickFunc={() =>
          handleListItemToggle(
            actionType === "movie" ? "movie" : "show",
            tmdbId,
            isFavorite,
            "favorites",
          )
        }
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
