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
  useRemoveEpisodeWatchEvent,
  useRemoveMediaFromHistory,
  useRemoveMovieWatchEvent,
  useRemoveSeasonFromHistory,
} from "../../../../../hooks/useToggleHistory";
import useListItemToggleHandler from "../../../../../hooks/useToggleUserListItem";
import MoreOptionsDropdown from "../../../../shared/MoreOptionsDropdown";
import {
  getAddMovieConfirm,
  getAddSeasonConfirm,
  getAddShowConfirm,
  getRemoveEpisodeWatchConfirm,
  getRemoveMovieConfirm,
  getRemoveMovieWatchConfirm,
  getRemoveSeasonConfirm,
  getRemoveShowConfirm,
} from "../../../../history/getConfirmDialogConfig";
import {
  getMovieMoreOptions,
  getSeasonMoreOptions,
  getShowMoreOptions,
} from "../../../../history/getMoreOptionsConfig";
import { useNavigate } from "react-router";

export default function MediaItemActions({
  title,
  mediaLists,
  tmdbId,
  actionType,
  trailer,
  releaseDate,
  seasonNumber,
  episodeItem,
  setHistorySidebarTarget,
  historyItemId,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
}) {
  const isMedia = actionType === "show" || actionType === "movie";
  const isSeason = actionType === "season";
  const isEpisode = actionType === "episode";
  const navigate = useNavigate();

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
  const removeEpisodeWatch = useRemoveEpisodeWatchEvent();
  const removeMovieWatch = useRemoveMovieWatchEvent();

  const isWatchlist = mediaLists?.["watchlist"];
  const isFavorite = mediaLists?.["favorites"];
  const isWatched = mediaLists?.["history"]?.inHistory;
  const isCompleted =
    isWatched &&
    (mediaLists["history"]?.status === "completed" ||
      (isSeason && seasonNumber < nextEpisodeSeasonNumber));
  const isReleased = releaseDate ? new Date(releaseDate) <= new Date() : true;

  let confirmation, onAdd, onRemove, onGetHistory, options, onRemoveWatch;

  console.log(isCompleted);

  switch (actionType) {
    case "movie":
      onAdd = ({ dateInfo }) =>
        addMedia.mutate({ type: actionType, tmdbId, dateInfo });
      onRemove = () => removeMedia.mutate({ type: actionType, tmdbId });
      onRemoveWatch = ({ watchItemId }) =>
        removeMovieWatch.mutate({ watchItemId });
      onGetHistory = () =>
        setHistorySidebarTarget({
          tmdbId,
          type: actionType,
          historyItemId,
          requiresConfirmation: true,
          confirmation: getRemoveMovieWatchConfirm({
            title,
            onConfirm: onRemoveWatch,
          }),
        });

      if (!isWatched)
        confirmation = getAddMovieConfirm({ title, onConfirm: onAdd });
      else
        confirmation = getRemoveMovieConfirm({
          title,
          onConfirm: onRemove,
        });

      options = getMovieMoreOptions({
        isWatched,
        onAdd,
        onRemove,
        onGetHistory,
        title,
      });
      break;
    case "show":
      onAdd = ({ dateInfo }) =>
        addMedia.mutate({ type: actionType, tmdbId, dateInfo });
      onRemove = () => removeMedia.mutate({ type: actionType, tmdbId });
      onRemoveWatch = ({ watchItemId }) =>
        removeEpisodeWatch.mutate({ watchItemId });

      onGetHistory = () => {
        setHistorySidebarTarget({
          tmdbId,
          type: actionType,
          historyItemId,
          requiresConfirmation: true,
          confirmation: getRemoveEpisodeWatchConfirm({
            title,
            onConfirm: onRemoveWatch,
          }),
        });
      };

      if (!isWatched)
        confirmation = getAddShowConfirm({ title, onConfirm: onAdd });
      else
        confirmation = getRemoveShowConfirm({
          title,
          onConfirm: onRemove,
        });

      options = getShowMoreOptions({
        isWatched,
        isCompleted,
        title,
        onAdd,
        onRemove,
        onGetHistory,
        goToNextUp: () => {
          navigate(
            `season/${nextEpisodeSeasonNumber}/episode/${nextEpisodeNumber}`,
            { state: { scrollToTop: true } },
          );
        },
      });
      break;
    case "season":
      onAdd = ({ dateInfo }) => {
        addSeason.mutate({ tmdbId, seasonNumber, dateInfo });
      };
      onRemove = () => removeSeason.mutate({ tmdbId, seasonNumber });
      onRemoveWatch = ({ watchItemId }) =>
        removeEpisodeWatch.mutate({ watchItemId });
      onGetHistory = () => {
        setHistorySidebarTarget({
          tmdbId,
          type: actionType,
          historyItemId,
          seasonNumber,
          requiresConfirmation: true,
          confirmation: getRemoveEpisodeWatchConfirm({
            title,
            onConfirm: onRemoveWatch,
          }),
        });
      };
      if (!isWatched) {
        confirmation = getAddSeasonConfirm({
          title,
          seasonNumber,
          onConfirm: onAdd,
        });
      } else {
        confirmation = getRemoveSeasonConfirm({
          title,
          seasonNumber,
          onConfirm: onRemove,
        });
      }
      options = getSeasonMoreOptions({
        isWatched,
        isCompleted,
        title,
        onAdd,
        onRemove,
        onGetHistory,
      });
  }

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
