import { getRemoveMovieWatchConfirm } from "../components/history/getConfirmDialogConfig";
import {
  useAddEpisodeToHistory,
  useAddMediaToHistory,
  useRemoveEpisodeFromHistory,
  useRemoveMediaFromHistory,
  useRemoveMovieWatchEvent,
} from "./useToggleHistory";

function useEpisodeHistoryActions({
  tmdbId,
  seasonNumber,
  episodeNumber,
  setHistorySidebarTarget,
  historyItemId,
  episodeId,
}) {
  const { mutate: addEpisode, isPending: isAdding } = useAddEpisodeToHistory();
  const { mutate: removeEpisode, isPending: isRemoving } =
    useRemoveEpisodeFromHistory();

  function handleAddEpisode(confirmData) {
    console.log(confirmData);
    addEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      ...confirmData,
    });
  }

  function handleRemoveEpisode(confirmData) {
    removeEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      ...confirmData,
    });
  }

  function handleGetHistory() {
    setHistorySidebarTarget({
      historyItemId,
      episodeId,
      tmdbId,
      type: "episode",
      seasonNumber,
      episodeNumber,
    });
  }

  return {
    handleAddEpisode,
    isAdding,
    handleRemoveEpisode,
    isRemoving,
    handleGetHistory,
  };
}

function useShowHistoryActions({}) {
  const { mutate: addShow, isPending: isAdding } = useAddMediaToHistory();
  const { mutate: removeShow, isPending: isRemoving } =
    useRemoveMediaFromHistory();
}

function useMovieHistoryActions({
  tmdbId,
  historyItemId,
  setHistorySidebarTarget,
  title,
}) {
  const { mutate: addMovie, isPending: isAdding } = useAddMediaToHistory();
  const { mutate: removeMovie, isPending: isRemoving } =
    useRemoveMediaFromHistory();
  const { mutate: removeMovieWatch, isPending: isRemoveWatch } =
    useRemoveMovieWatchEvent();

  function handleAddMovie(confirmData) {
    addMovie({ tmdbId, type: "movie", ...confirmData });
  }

  function handleRemoveMovie(confirmData) {
    removeMovie({ tmdbId, type: "movie", ...confirmData });
  }

  function handleRemoveMovieWatch({ watchItemId, confirmData }) {
    removeMovieWatch({ watchItemId, ...confirmData });
  }

  function handleGetMovieHistory() {
    setHistorySidebarTarget({
      tmdbId,
      type: "movie",
      historyItemId,
      requiresConfirmation: true,
      confirmation: getRemoveMovieWatchConfirm({
        title,
        onConfirm: handleRemoveMovieWatch,
      }),
    });
  }

  return {
    handleAddMovie,
    handleRemoveMovie,
    isAdding,
    isRemoving,
    handleGetMovieHistory,
  };
}

export {
  useEpisodeHistoryActions,
  useShowHistoryActions,
  useMovieHistoryActions,
};
