import {
  getAddEpisodeConfirm,
  getAddMovieConfirm,
  getAddSeasonConfirm,
  getAddShowConfirm,
  getRemoveEpisodeConfirm,
  getRemoveEpisodeWatchConfirm,
  getRemoveMovieConfirm,
  getRemoveMovieWatchConfirm,
  getRemoveSeasonConfirm,
  getRemoveShowConfirm,
} from "./getHistoryConfirmDialogConfig.jsx";
import {
  getEpisodeMoreOptions,
  getMovieMoreOptions,
  getSeasonMoreOptions,
  getShowMoreOptions,
} from "./getMoreOptionsConfig";

export default function getHistoryActionConfig({
  actionType,
  historyState,
  displayTitle,
  historyActions,
  includeWatchedUntilHere = true,
}) {
  const {
    handleAdd,
    handleRemove,
    handleRemoveWatch,
    handleGetHistory,
    isAdding,
    isRemoving,
  } = historyActions;

  const {
    isWatched,
    isCompleted,
    isCaughtUp,
    isReleased,
    isWatchedUntilHere,
    isSingleWatch = false,
  } = historyState;

  let confirmation, options, historyTooltipAction;
  switch (actionType) {
    case "movie":
      if (!isWatched)
        confirmation = getAddMovieConfirm({
          displayTitle,
          onConfirm: handleAdd,
        });
      else if (isSingleWatch)
        confirmation = getRemoveMovieWatchConfirm({
          displayTitle,
          onConfirm: handleRemoveWatch,
        });
      else
        confirmation = getRemoveMovieConfirm({
          displayTitle,
          onConfirm: handleRemove,
        });
      options = getMovieMoreOptions({
        isWatched,
        isReleased,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
        displayTitle,
      });
      historyTooltipAction = "Mark";
      break;
    case "show":
      if (!isWatched || (isWatched && !(isCompleted || isCaughtUp)))
        confirmation = getAddShowConfirm({
          displayTitle,
          onConfirm: handleAdd,
        });
      else
        confirmation = getRemoveShowConfirm({
          displayTitle,
          onConfirm: handleRemove,
        });

      options = getShowMoreOptions({
        isWatched,
        isCompleted,
        isCaughtUp,
        isReleased,
        displayTitle,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
        ...(historyActions.handleGoToNextUp && {
          goToNextUp: historyActions.handleGoToNextUp,
        }),
      });
      historyTooltipAction = "Mark remaining episodes of";
      break;
    case "season":
      if (!isWatched || (isWatched && !isCompleted))
        confirmation = getAddSeasonConfirm({
          displayTitle,
          onConfirm: handleAdd,
        });
      else {
        confirmation = getRemoveSeasonConfirm({
          displayTitle,
          onConfirm: handleRemove,
        });
      }
      options = getSeasonMoreOptions({
        isWatched,
        isCompleted,
        isReleased,
        displayTitle,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
      });
      historyTooltipAction = "Mark remaining episodes of";
      break;
    case "episode": {
      if (!isWatched) {
        confirmation = getAddEpisodeConfirm({
          displayTitle,
          onConfirm: handleAdd,
        });
      } else if (isSingleWatch) {
        confirmation = getRemoveEpisodeWatchConfirm({
          displayTitle,
          onConfirm: handleRemoveWatch,
        });
      } else {
        confirmation = getRemoveEpisodeConfirm({
          displayTitle,
          onConfirm: handleRemove,
        });
      }
      options = getEpisodeMoreOptions({
        isWatched,
        isReleased,
        isCompleted,
        isWatchedUntilHere,
        includeWatchedUntilHere,
        displayTitle,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onAddThrough: historyActions.handleAddThrough,
        onGetHistory: handleGetHistory,
      });
      historyTooltipAction = "Mark";
    }
  }

  let historyTooltip = `${displayTitle} has not released yet`;
  if (isReleased) {
    if (isAdding) historyTooltip = `Marking ${displayTitle} as watched`;
    else if (isRemoving)
      historyTooltip = `Removing ${displayTitle} from history`;
    else if (!isWatched) historyTooltip = `Mark ${displayTitle} as watched`;
    else if (
      isWatched &&
      isCompleted != null &&
      isCaughtUp != null &&
      !(isCompleted || isCaughtUp)
    )
      historyTooltip = `${historyTooltipAction} ${displayTitle} as watched`;
    else if (isWatched) historyTooltip = `Remove ${displayTitle} from history`;
  }
  return {
    confirmation,
    options,
    isAdding,
    isRemoving,
    historyTooltip,
  };
}
