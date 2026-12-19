import { requestFromApi } from "./apiClient";

async function getHistory() {
  const url = "/history";
  return requestFromApi(url);
}

async function getRecentlyWatched() {
  const url = "/history/recently-watched";
  return requestFromApi(url);
}

async function getUpNextEpisodes() {
  const url = "/history/next-up";
  return requestFromApi(url);
}

async function addMediaToHistory({ type, tmdbId, dateInfo }) {
  return requestFromApi(`/history/${type}/${tmdbId}`, {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(dateInfo),
  });
}

async function removeMediaFromHistory({ type, tmdbId }) {
  return requestFromApi(`/history/${type}/${tmdbId}`, {
    method: "DELETE",
  });
}

async function addSeasonToHistory({ tmdbId, seasonNumber, dateInfo }) {
  return requestFromApi(`/history/show/${tmdbId}/season/${seasonNumber}`, {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(dateInfo),
  });
}

async function removeSeasonFromHistory({ tmdbId, seasonNumber }) {
  return requestFromApi(`/history/show/${tmdbId}/season/${seasonNumber}`, {
    method: "DELETE",
  });
}

async function addEpisodeToHistory({
  tmdbId,
  seasonNumber,
  episodeNumber,
  dateInfo,
}) {
  return requestFromApi(
    `/history/show/${tmdbId}/season/${seasonNumber}/episode/${episodeNumber}`,
    {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(dateInfo),
    },
  );
}

async function addEpisodeThroughToHistory({
  tmdbId,
  seasonNumber,
  episodeNumber,
  dateInfo,
}) {
  return requestFromApi(
    `/history/show/${tmdbId}/episodes/through/season/${seasonNumber}/episode/${episodeNumber}`,
    {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(dateInfo),
    },
  );
}

async function removeEpisodeFromHistory({
  tmdbId,
  seasonNumber,
  episodeNumber,
}) {
  return requestFromApi(
    `/history/show/${tmdbId}/season/${seasonNumber}/episode/${episodeNumber}`,
    {
      method: "DELETE",
    },
  );
}

async function removeEpisodeWatchEvent({ watchItemId }) {
  return requestFromApi(`/history/show/episode-watches/${watchItemId}`, {
    method: "DELETE",
  });
}

async function removeMovieWatchEvent({ watchItemId }) {
  return requestFromApi(`/history/movie/watches/${watchItemId}`, {
    method: "DELETE",
  });
}

async function getWatchedEpisodes(historyItemId) {
  const url = `/history/watched-episodes/${historyItemId}`;
  return requestFromApi(url);
}

async function getWatchedEpisodesForSeason(seasonNumber) {
  const url = `/history/episode-watches/season/${seasonNumber}`;
  return requestFromApi(url);
}

async function getHistoryItem(historyItemId) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const url = `/history/items/${historyItemId}?timeZone=${timeZone}`;
  return requestFromApi(url);
}

async function getEpisodeWatches(episodeId) {
  const url = `/history/episode-watches/${episodeId}`;
  return requestFromApi(url);
}

export {
  getRecentlyWatched,
  getUpNextEpisodes,
  getHistory,
  addMediaToHistory,
  getEpisodeWatches,
  addSeasonToHistory,
  addEpisodeToHistory,
  getWatchedEpisodes,
  getHistoryItem,
  removeMediaFromHistory,
  removeSeasonFromHistory,
  removeEpisodeFromHistory,
  addEpisodeThroughToHistory,
  removeEpisodeWatchEvent,
  removeMovieWatchEvent,
  getWatchedEpisodesForSeason,
};
