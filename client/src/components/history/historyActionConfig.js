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
} from "./getConfirmDialogConfig";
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
}) {
  const {
    handleAdd,
    handleRemove,
    handleRemoveWatch,
    handleGetHistory,
    isAdding,
    isRemoving,
  } = historyActions;

  const { isWatched, isCompleted, isCaughtUp, isReleased } = historyState;
  console.log({ isWatched, isCompleted, isCaughtUp, isReleased });
  console.log(isWatched && !(isCompleted || isCaughtUp));
  let confirmation, options;
  switch (actionType) {
    case "movie":
      if (!isWatched)
        confirmation = getAddMovieConfirm({
          displayTitle,
          onConfirm: handleAdd,
        });
      else
        confirmation = getRemoveMovieConfirm({
          displayTitle,
          onConfirm: handleRemove,
        });
      options = getMovieMoreOptions({
        isWatched,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
        displayTitle,
      });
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
        displayTitle,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
        ...(historyActions.handleGoToNextUp && {
          goToNextUp: historyActions.handleGoToNextUp,
        }),
      });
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
        displayTitle,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
      });
      break;
    case "episode": {
      if (!isWatched) {
        confirmation = getAddEpisodeConfirm({
          displayTitle,
          seasonNumber,
          episodeNumber,
          onConfirm: handleAdd,
        });
      } else {
        confirmation = getRemoveEpisodeConfirm({
          displayTitle,
          seasonNumber,
          episodeNumber,
          onConfirm: handleRemove,
        });
      }
      options = getEpisodeMoreOptions({
        isWatched,
        isCompleted,
        displayTitle,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
      });
    }
  }

  let historyTooltip = `${displayTitle} has not released yet`;
  if (isReleased) {
    if (isAdding) historyTooltip = `Marking ${displayTitle} as watched`;
    else if (isRemoving)
      historyTooltip = `Removing ${displayTitle} from history`;
    else if (!isWatched) historyTooltip = `Mark ${displayTitle} as watched`;
    else if (isWatched && !(isCompleted || isCaughtUp))
      historyTooltip = `Mark remaining episodes of ${displayTitle} as watched`;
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
