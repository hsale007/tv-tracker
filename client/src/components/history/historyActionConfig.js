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

export default function getHistoryActionConfig({
  actionType,
  isWatched,
  isCompleted,
  isReleased,
  title,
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
    // onAdd = ({ dateInfo }) => {
    //   addSeason.mutate({ tmdbId, seasonNumber, dateInfo });
    // };
    // onRemove = () => removeSeason.mutate({ tmdbId, seasonNumber });
    // onRemoveWatch = ({ watchItemId }) =>
    //   removeEpisodeWatch.mutate({ watchItemId });
    // onGetHistory = () => {
    //   setHistorySidebarTarget({
    //     tmdbId,
    //     type: actionType,
    //     historyItemId,
    //     seasonNumber,
    //     requiresConfirmation: true,
    //     confirmation: getRemoveEpisodeWatchConfirm({
    //       title,
    //       onConfirm: onRemoveWatch,
    //     }),
    //   });
    // };
    // if (!isWatched) {
    //   confirmation = getAddSeasonConfirm({
    //     title,
    //     seasonNumber,
    //     onConfirm: onAdd,
    //   });
    // } else {
    //   confirmation = getRemoveSeasonConfirm({
    //     title,
    //     seasonNumber,
    //     onConfirm: onRemove,
    //   });
    // }
    // options = getSeasonMoreOptions({
    //   isWatched,
    //   isCompleted,
    //   title,
    //   onAdd,
    //   onRemove,
    //   onGetHistory,
    // });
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
