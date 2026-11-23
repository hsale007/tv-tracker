import {
  useAddEpisodeToHistory,
  useRemoveEpisodeFromHistory,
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

  function handleAddEpisode(dateInfo) {
    console.log(dateInfo);
    addEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
      dateInfo,
    });
  }

  function handleRemoveEpisode() {
    removeEpisode({
      tmdbId,
      seasonNumber,
      episodeNumber,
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

export { useEpisodeHistoryActions };
