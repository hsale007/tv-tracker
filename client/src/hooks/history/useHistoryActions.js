import { useNavigate } from "react-router";
import {
  getRemoveEpisodeWatchConfirm,
  getRemoveMovieWatchConfirm,
} from "../../components/history/getHistoryConfirmDialogConfig.jsx";
import {
  useRemoveEpisodeFromHistory,
  useRemoveEpisodeWatchEvent,
  useRemoveMediaFromHistory,
  useRemoveMovieWatchEvent,
  useRemoveSeasonFromHistory,
} from "./useRemoveFromHistory";
import {
  useAddEpisodeThroughToHistory,
  useAddEpisodeToHistory,
  useAddMediaToHistory,
  useAddSeasonToHistory,
} from "./useAddToHistory";

const clearHistorySidebar = (setHistorySidebarTarget) => {
  setHistorySidebarTarget((prev) => {
    if (prev === null) return null;
    return {
      ...prev,
      historyItemId: undefined,
    };
  });
};

function useEpisodeHistoryActions({
  tmdbId,
  seasonNumber,
  episodeNumber,
  setHistorySidebarTarget,
  historyItemId,
  episodeId,
  episodeTitle,
}) {
  const { mutate: addEpisode, isPending: isAdding } = useAddEpisodeToHistory();
  const { mutate: removeEpisode, isPending: isRemoving } =
    useRemoveEpisodeFromHistory();
  const { mutate: addEpisodesThrough, isPending: isAddingThrough } =
    useAddEpisodeThroughToHistory();

  const { mutate: removeWatch, isPending: isRemovingWatch } =
    useRemoveEpisodeWatchEvent();

  function handleAdd(confirmData) {
    addEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      ...confirmData,
    });
  }

  function handleRemove(confirmData) {
    removeEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      ...confirmData,
    });
  }

  function handleAddThrough(confirmData) {
    addEpisodesThrough({
      tmdbId: tmdbId,
      seasonNumber: seasonNumber,
      episodeNumber: episodeNumber,
      ...confirmData,
    });
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    removeWatch({ watchItemId, ...confirmData });
  }

  function handleGetHistory() {
    setHistorySidebarTarget({
      historyItemId,
      episodeId,
      tmdbId,
      requiresConfirmation: true,
      confirmation: getRemoveEpisodeWatchConfirm({
        displayTitle: episodeTitle,
        onConfirm: handleRemoveWatch,
      }),
      type: "episode",
      seasonNumber,
      episodeNumber,
      displayTitle: episodeTitle,
    });
  }

  return {
    handleAdd,
    isAdding,
    handleRemove,
    isRemoving,
    handleGetHistory,
    handleAddThrough,
    isAddingThrough,
  };
}

function useShowHistoryActions({
  tmdbId,
  historyItemId,
  setHistorySidebarTarget,
  title,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
}) {
  const { mutate: addShow, isPending: isAdding } = useAddMediaToHistory();
  const { mutate: removeShow, isPending: isRemoving } =
    useRemoveMediaFromHistory();
  const { mutate: removeEpisodeWatch, isPending: isRemovingWatch } =
    useRemoveEpisodeWatchEvent();
  const navigate = useNavigate();

  function handleAdd(confirmData) {
    addShow(
      { tmdbId, type: "show", ...confirmData },
      // {
      //   onSuccess: (response) => {
      //     if (!response) return null;
      //     const historyItemId = response.data?.historyItem.id;
      //     setHistorySidebarTarget((prev) => {
      //       return {
      //         tmdbId,
      //         type: "show",
      //         historyItemId,
      //         requiresConfirmation: true,
      //         confirmation: getRemoveEpisodeWatchConfirm({
      //           title,
      //           onConfirm: handleRemoveWatch,
      //         }),
      //       };
      //     });
      //   },
      // },
    );
  }

  function handleRemove(confirmData) {
    removeShow(
      { tmdbId, type: "show", title, ...confirmData },
      {
        onSuccess: () => clearHistorySidebar(setHistorySidebarTarget),
      },
    );
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    removeEpisodeWatch(
      { watchItemId, ...confirmData },
      {
        onSuccess: (response) => {
          if (response?.data?.historyItemDeleted)
            clearHistorySidebar(setHistorySidebarTarget);
        },
      },
    );
  }

  function handleGetHistory() {
    setHistorySidebarTarget({
      tmdbId,
      type: "show",
      historyItemId,
      requiresConfirmation: true,
      displayTitle: title,
      confirmation: getRemoveEpisodeWatchConfirm({
        title,
        onConfirm: handleRemoveWatch,
      }),
    });
  }

  function handleGoToNextUp() {
    navigate(`season/${nextEpisodeSeasonNumber}/episode/${nextEpisodeNumber}`, {
      state: { scrollToTop: true },
    });
  }

  return {
    handleAdd,
    handleRemove,
    handleRemoveWatch,
    handleGetHistory,
    ...(nextEpisodeSeasonNumber && nextEpisodeNumber && { handleGoToNextUp }),
    isAdding,
    isRemoving,
    isRemovingWatch,
  };
}

function useSeasonHistoryActions({
  tmdbId,
  title,
  seasonNumber,
  historyItemId,
  setHistorySidebarTarget,
}) {
  const { mutate: addSeason, isPending: isAdding } = useAddSeasonToHistory();
  const { mutate: removeSeason, isPending: isRemoving } =
    useRemoveSeasonFromHistory();
  const { mutate: removeEpisodeWatch, isPending: isRemovingWatch } =
    useRemoveEpisodeWatchEvent();
  function handleAdd(confirmData) {
    console.log("we have to handle adding season");
    addSeason({ tmdbId, type: "show", seasonNumber, ...confirmData });
  }
  function handleRemove(confirmData) {
    console.log("we have to remove season");
    removeSeason({ tmdbId, type: "show", seasonNumber, ...confirmData });
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    removeEpisodeWatch(
      { watchItemId, ...confirmData },
      {
        onSuccess: (data) => {
          if (data?.data?.historyItemDeleted)
            clearHistorySidebar(setHistorySidebarTarget);
        },
      },
    );
  }

  function handleGetHistory() {
    setHistorySidebarTarget({
      tmdbId,
      type: "season",
      historyItemId,
      seasonNumber,
      displayTitle: `${title} Season ${seasonNumber}`,
      requiresConfirmation: true,
      confirmation: getRemoveEpisodeWatchConfirm({
        title,
        onConfirm: handleRemoveWatch,
      }),
    });
  }

  return { handleAdd, handleRemove, isAdding, isRemoving, handleGetHistory };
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
  const { mutate: removeMovieWatch, isPending: isRemovingWatch } =
    useRemoveMovieWatchEvent();

  function handleAdd(confirmData) {
    console.log("we have to handle adding movies");
    addMovie({ tmdbId, type: "movie", ...confirmData });
  }

  function handleRemove(confirmData) {
    console.log("we have to handle removing movies");
    removeMovie({ tmdbId, type: "movie", title, ...confirmData });
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    removeMovieWatch(
      { watchItemId, ...confirmData },
      {
        onSuccess: (response) => {
          if (response?.data?.historyItemDeleted)
            clearHistorySidebar(setHistorySidebarTarget);
        },
      },
    );
  }

  function handleGetHistory() {
    setHistorySidebarTarget({
      tmdbId,
      type: "movie",
      historyItemId,
      requiresConfirmation: true,
      displayTitle: title,
      confirmation: getRemoveMovieWatchConfirm({
        displayTitle: title,
        onConfirm: handleRemoveWatch,
      }),
    });
  }

  return {
    handleAdd,
    handleRemove,
    handleRemoveWatch,
    isAdding,
    isRemoving,
    handleGetHistory,
  };
}

export {
  useEpisodeHistoryActions,
  useShowHistoryActions,
  useMovieHistoryActions,
  useSeasonHistoryActions,
};
