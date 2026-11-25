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
  isWatched,
  isCompleted,
  isReleased,
  title,
  historyActions,
  seasonNumber,
  episodeNumber,
}) {
  const {
    handleAdd,
    handleRemove,
    handleRemoveWatch,
    handleGetHistory,
    isAdding,
    isRemoving,
  } = historyActions;

  let confirmation, options;
  switch (actionType) {
    case "movie":
      if (!isWatched)
        confirmation = getAddMovieConfirm({ title, onConfirm: handleAdd });
      else
        confirmation = getRemoveMovieConfirm({
          title,
          onConfirm: handleRemove,
        });
      options = getMovieMoreOptions({
        isWatched,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
        title,
      });
      break;
    case "show":
      if (!isWatched)
        confirmation = getAddShowConfirm({
          title,
          onConfirm: handleAdd,
        });
      else
        confirmation = getRemoveShowConfirm({
          title,
          onConfirm: handleRemove,
        });
      options = getShowMoreOptions({
        isWatched,
        isCompleted,
        title,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
        ...(historyActions.handleGoToNextUp && {
          goToNextUp: historyActions.handleGoToNextUp,
        }),
      });
      break;
    case "season":
      if (!isWatched) {
        confirmation = getAddSeasonConfirm({
          title,
          seasonNumber,
          onConfirm: handleAdd,
        });
      } else {
        confirmation = getRemoveSeasonConfirm({
          title,
          seasonNumber,
          onConfirm: handleRemove,
        });
      }
      options = getSeasonMoreOptions({
        isWatched,
        isCompleted,
        title,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
      });
      break;
    case "episode": {
      if (!isWatched) {
        confirmation = getAddEpisodeConfirm({
          title,
          seasonNumber,
          episodeNumber,
          onConfirm: handleAdd,
        });
      } else {
        confirmation = getRemoveEpisodeConfirm({
          title,
          seasonNumber,
          episodeNumber,
          onConfirm: handleRemove,
        });
      }
      options = getEpisodeMoreOptions({
        isWatched,
        isCompleted,
        title,
        onAdd: handleAdd,
        onRemove: handleRemove,
        onGetHistory: handleGetHistory,
      });
    }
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
