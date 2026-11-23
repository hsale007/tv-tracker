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

export default function getHistoryActionConfig({
  actionType,
  isWatched,
  isCompleted,
  title,
  tmdbId,
  seasonNumber,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
  setHistorySidebarTarget,
}) {
  const addMedia = useAddMediaToHistory();
  const addSeason = useAddSeasonToHistory();

  const removeMedia = useRemoveMediaFromHistory();
  const removeSeason = useRemoveSeasonFromHistory();
  const removeEpisodeWatch = useRemoveEpisodeWatchEvent();
  const removeMovieWatch = useRemoveMovieWatchEvent();

  const navigate = useNavigate();

  let confirmation, onAdd, onRemove, onGetHistory, options, onRemoveWatch;
  console.log("in here");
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

  return {
    confirmation,
    onAdd,
    onRemove,
    onGetHistory,
    options,
    onRemoveWatch,
  };
}
