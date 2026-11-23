import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { FaCheck } from "react-icons/fa6";
import MediaActionButton from "../../../shared/MediaActionButton";
import { FaCheckDouble } from "react-icons/fa6";
import ConfirmDialogModal from "../../../../shared/ConfirmDialogModal";
import { useState } from "react";
import useListItemToggleHandler from "../../../../../hooks/useToggleUserListItem";
import MoreOptionsDropdown from "../../../../shared/MoreOptionsDropdown";
import { useGetMediaLists } from "../../../../../hooks/useUserLibrary";
import getHistoryActionConfig from "../../../../history/historyActionConfig";

export default function MediaItemActions({
  title,
  tmdbId,
  actionType,
  trailer,
  releaseDate,
  seasonNumber,
  setHistorySidebarTarget,
  historyItemId,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
}) {
  const isMedia = actionType === "show" || actionType === "movie";
  const isSeason = actionType === "season";
  const isEpisode = actionType === "episode";
  const mediaLists = useGetMediaLists(
    tmdbId,
    actionType === "movie" ? "movie" : "show",
  );

  const {
    handleListItemToggle,
    isPending: listItemToggleIsPending,
    isError,
    error,
  } = useListItemToggleHandler(mediaLists !== null);

  const [waitingForConfirmaiton, setWaitingForConfirmation] = useState(false);

  const isWatchlist = mediaLists?.["watchlist"];
  const isFavorite = mediaLists?.["favorites"];
  const isWatched =
    mediaLists?.["history"]?.inHistory !== undefined ||
    historyItemId !== undefined;
  const isCompleted =
    isWatched &&
    (mediaLists?.["history"]?.status === "completed" ||
      (isSeason && seasonNumber < nextEpisodeSeasonNumber));
  const isReleased = releaseDate ? new Date(releaseDate) <= new Date() : true;
  console.log(mediaLists, nextEpisodeSeasonNumber);

  const { confirmation, options } = getHistoryActionConfig({
    actionType,
    isWatched,
    isCompleted,
    title,
    tmdbId,
    seasonNumber,
    nextEpisodeSeasonNumber,
    nextEpisodeNumber,
    setHistorySidebarTarget,
  });

  return (
    <div className="bg-black/50 max-w-max flex py-4 gap-6 px-6 rounded-3xl mt-auto">
      {waitingForConfirmaiton && (
        <ConfirmDialogModal
          closeModal={() => setWaitingForConfirmation(false)}
          title={confirmation.title}
          message={confirmation.message}
          action={confirmation.action}
          onConfirm={confirmation.onConfirm}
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
      {isMedia && (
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
      )}
      {isMedia && (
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
      )}

      {trailer && <TrailerButton trailer={trailer} />}

      <MoreOptionsDropdown iconSize={40} options={options} />
    </div>
  );
}
