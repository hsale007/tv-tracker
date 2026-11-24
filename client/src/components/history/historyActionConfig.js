import { useNavigate } from "react-router";
import {
  useAddMediaToHistory,
  useAddSeasonToHistory,
  useRemoveEpisodeWatchEvent,
  useRemoveMediaFromHistory,
  useRemoveMovieWatchEvent,
  useRemoveSeasonFromHistory,
} from "../../hooks/useToggleHistory";
import {
  getAddMovieConfirm,
  getAddSeasonConfirm,
  getAddShowConfirm,
  getRemoveEpisodeWatchConfirm,
  getRemoveMovieConfirm,
  getRemoveMovieWatchConfirm,
  getRemoveSeasonConfirm,
  getRemoveShowConfirm,
} from "./getConfirmDialogConfig";
import {
  getMovieMoreOptions,
  getSeasonMoreOptions,
  getShowMoreOptions,
} from "./getMoreOptionsConfig";
import {
  useMovieHistoryActions,
  useShowHistoryActions,
} from "../../hooks/useHistoryActions";

export default function getHistoryActionConfig({
  actionType,
  isWatched,
  isCompleted,
  isReleased,
  title,
  tmdbId,
  seasonNumber,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
  setHistorySidebarTarget,
  historyItemId,
}) {
  const addSeason = useAddSeasonToHistory();

  const removeSeason = useRemoveSeasonFromHistory();
  const removeEpisodeWatch = useRemoveEpisodeWatchEvent();
  const removeMovieWatch = useRemoveMovieWatchEvent();

  const {
    handleAddMovie,
    handleRemoveMovie,
    isAdding: isAddingMovie,
    isRemoving: isRemovingMovie,
    handleGetMovieHistory,
  } = useMovieHistoryActions({
    tmdbId,
    historyItemId,
    setHistorySidebarTarget,
  });

  const {
    handleAddShow,
    handleRemoveShow,
    isAdding: isAddingShow,
    isRemoving: isRemovingShow,
    handleGetShowHistory,
  } = useShowHistoryActions({ tmdbId, setHistorySidebarTarget, title });

  const navigate = useNavigate();

  let confirmation, options, isAdding, isRemoving;
  switch (actionType) {
    case "movie":
      if (!isWatched)
        confirmation = getAddMovieConfirm({ title, onConfirm: handleAddMovie });
      else
        confirmation = getRemoveMovieConfirm({
          title,
          onConfirm: handleRemoveMovie,
        });
      isAdding = isAddingMovie;
      isRemoving = isRemovingMovie;
      options = getMovieMoreOptions({
        isWatched,
        onAdd: handleAddMovie,
        onRemove: handleRemoveMovie,
        onGetHistory: handleGetMovieHistory,
        title,
      });
      break;
    case "show":
      if (!isWatched)
        confirmation = getAddShowConfirm({ title, onConfirm: handleAddShow });
      else
        confirmation = getRemoveShowConfirm({
          title,
          onConfirm: handleRemoveShow,
        });
      isAdding = isAddingShow;
      isRemoving = isRemovingShow;
      options = getShowMoreOptions({
        isWatched,
        isCompleted,
        title,
        onAdd: handleAddShow,
        onRemove: handleRemoveShow,
        onGetHistory: handleGetShowHistory,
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

  let historyTooltip = `${title} has not released yet`;
  if (isReleased) {
    if (isAdding) historyTooltip = `Adding ${title} to history`;
    else if (isRemoving) historyTooltip = `Removing ${title} from history`;
    else if (!isWatched) historyTooltip = `Add ${title} to history`;
    else if (isWatched) historyTooltip = `Remove ${title} from history`;
  }

  return {
    confirmation,
    options,
    isAdding,
    isRemoving,
    historyTooltip,
  };
}
