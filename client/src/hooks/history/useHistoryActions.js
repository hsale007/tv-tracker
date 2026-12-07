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
import { useRequireAuth } from "../useUserAuth.js";
import { useHistorySidebar } from "../../contexts/HistorySidebarContext.jsx";
import { generateSlug } from "../../utils/generateSlug.js";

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
  historyItemId,
  episodeId,
  episodeTitle,
}) {
  const requireAuth = useRequireAuth();
  const { setHistorySidebarTarget } = useHistorySidebar();

  const { mutate: addEpisode, isPending: isAdding } = useAddEpisodeToHistory();
  const { mutate: removeEpisode, isPending: isRemoving } =
    useRemoveEpisodeFromHistory();
  const { mutate: addEpisodesThrough, isPending: isAddingThrough } =
    useAddEpisodeThroughToHistory();

  const { mutate: removeWatch, isPending: isRemovingWatch } =
    useRemoveEpisodeWatchEvent();

  function handleAdd(confirmData) {
    if (requireAuth()) return;

    addEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      ...confirmData,
    });
  }

  function handleRemove(confirmData) {
    if (requireAuth()) return;

    removeEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      ...confirmData,
    });
  }

  function handleAddThrough(confirmData) {
    if (requireAuth()) return;

    addEpisodesThrough({
      tmdbId: tmdbId,
      seasonNumber: seasonNumber,
      episodeNumber: episodeNumber,
      ...confirmData,
    });
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    if (requireAuth()) return;

    removeWatch({ watchItemId, ...confirmData });
  }

  function handleGetHistory() {
    if (requireAuth()) return;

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
    requireAuth,
    handleRemoveWatch,
  };
}

function useShowHistoryActions({
  tmdbId,
  historyItemId,
  title,
  nextEpisodeSeasonNumber,
  nextEpisodeNumber,
}) {
  console.log({ nextEpisodeNumber, nextEpisodeSeasonNumber });
  const requireAuth = useRequireAuth();
  const { setHistorySidebarTarget } = useHistorySidebar();

  const { mutate: addShow, isPending: isAdding } = useAddMediaToHistory();
  const { mutate: removeShow, isPending: isRemoving } =
    useRemoveMediaFromHistory();
  const { mutate: removeEpisodeWatch, isPending: isRemovingWatch } =
    useRemoveEpisodeWatchEvent();
  const navigate = useNavigate();

  function handleAdd(confirmData) {
    if (requireAuth()) return;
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
    if (requireAuth()) return;
    removeShow(
      { tmdbId, type: "show", title, ...confirmData },
      {
        onSuccess: () => clearHistorySidebar(setHistorySidebarTarget),
      },
    );
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    if (requireAuth()) return;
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
    if (requireAuth()) return;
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
    if (requireAuth()) return;
    navigate(
      `/show/${generateSlug(title, tmdbId)}/season/${nextEpisodeSeasonNumber}/episode/${nextEpisodeNumber}`,
      {
        state: { scrollToTop: true },
      },
    );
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
    requireAuth,
  };
}

function useSeasonHistoryActions({
  tmdbId,
  title,
  seasonNumber,
  historyItemId,
}) {
  const requireAuth = useRequireAuth();
  const { setHistorySidebarTarget } = useHistorySidebar();

  const { mutate: addSeason, isPending: isAdding } = useAddSeasonToHistory();
  const { mutate: removeSeason, isPending: isRemoving } =
    useRemoveSeasonFromHistory();
  const { mutate: removeEpisodeWatch, isPending: isRemovingWatch } =
    useRemoveEpisodeWatchEvent();
  function handleAdd(confirmData) {
    if (requireAuth()) return;

    console.log("we have to handle adding season");
    addSeason({ tmdbId, type: "show", seasonNumber, ...confirmData });
  }
  function handleRemove(confirmData) {
    if (requireAuth()) return;

    console.log("we have to remove season");
    removeSeason({ tmdbId, type: "show", seasonNumber, ...confirmData });
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    if (requireAuth()) return;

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
    if (requireAuth()) return;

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

  return {
    handleAdd,
    handleRemove,
    isAdding,
    isRemoving,
    handleGetHistory,
    requireAuth,
  };
}

function useMovieHistoryActions({ tmdbId, historyItemId, title }) {
  const requireAuth = useRequireAuth();
  const { setHistorySidebarTarget } = useHistorySidebar();

  const { mutate: addMovie, isPending: isAdding } = useAddMediaToHistory();
  const { mutate: removeMovie, isPending: isRemoving } =
    useRemoveMediaFromHistory();
  const { mutate: removeMovieWatch, isPending: isRemovingWatch } =
    useRemoveMovieWatchEvent();

  function handleAdd(confirmData) {
    if (requireAuth()) return;

    console.log("we have to handle adding movies");
    addMovie({ tmdbId, type: "movie", ...confirmData });
  }

  function handleRemove(confirmData) {
    if (requireAuth()) return;

    console.log("we have to handle removing movies");
    removeMovie({ tmdbId, type: "movie", title, ...confirmData });
  }

  function handleRemoveWatch({ watchItemId, confirmData }) {
    if (requireAuth()) return;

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
    if (requireAuth()) return;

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
    requireAuth,
  };
}

export {
  useEpisodeHistoryActions,
  useShowHistoryActions,
  useMovieHistoryActions,
  useSeasonHistoryActions,
};
