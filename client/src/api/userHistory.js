import { requestFromApi } from "./apiClient";

async function getHistory() {
  // // await new Promise((resolve) => setTimeout(resolve, 2000));
  const url = "/api/history";
  return requestFromApi(url);
}

async function getRecentlyWatched() {
  // throw new Error();
  const url = "/api/history/recently-watched";
  return requestFromApi(url);
}

async function getUpNextEpisodes(token) {
  // throw new Error();
  const url = "/api/history/next-up";
  return requestFromApi(url);
}

async function addMediaToHistory({ type, tmdbId, dateInfo }) {
  // await new Promise((resolve) => setTimeout(resolve, 2000));
  let response;
  try {
    response = await fetch(`/api/history/${type}/${tmdbId}`, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(dateInfo),
    });
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function removeMediaFromHistory({ type, tmdbId }) {
  // await new Promise((resolve) => setTimeout(resolve, 4000));

  let response;
  try {
    response = await fetch(`/api/history/${type}/${tmdbId}`, {
      method: "DELETE",
    });
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function addSeasonToHistory({ tmdbId, seasonNumber, dateInfo }) {
  let response;
  try {
    response = await fetch(
      `/api/history/show/${tmdbId}/season/${seasonNumber}`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(dateInfo),
      },
    );
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function removeSeasonFromHistory({ tmdbId, seasonNumber }) {
  let response;
  try {
    response = await fetch(
      `/api/history/show/${tmdbId}/season/${seasonNumber}`,
      {
        method: "DELETE",
      },
    );
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function addEpisodeToHistory({
  tmdbId,
  seasonNumber,
  episodeNumber,
  dateInfo,
}) {
  // // await new Promise((resolve) => setTimeout(resolve, 2000));
  let response;
  try {
    response = await fetch(
      `/api/history/show/${tmdbId}/season/${seasonNumber}/episode/${episodeNumber}`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(dateInfo),
      },
    );
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function addEpisodeThroughToHistory({
  tmdbId,
  seasonNumber,
  episodeNumber,
  dateInfo,
}) {
  // // await new Promise((resolve) => setTimeout(resolve, 2000));
  let response;
  try {
    response = await fetch(
      `/api/history/show/${tmdbId}/episodes/through/season/${seasonNumber}/episode/${episodeNumber}`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(dateInfo),
      },
    );
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function removeEpisodeFromHistory({
  tmdbId,
  seasonNumber,
  episodeNumber,
}) {
  // // await new Promise((resolve) => setTimeout(resolve, 2000));
  let response;
  try {
    response = await fetch(
      `/api/history/show/${tmdbId}/season/${seasonNumber}/episode/${episodeNumber}`,
      {
        method: "DELETE",
      },
    );
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function removeEpisodeWatchEvent({ watchItemId }) {
  let response;
  try {
    response = await fetch(`/api/history/show/episode-watches/${watchItemId}`, {
      method: "DELETE",
    });
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function removeMovieWatchEvent({ watchItemId }) {
  let response;
  try {
    response = await fetch(`/api/history/movie/watches/${watchItemId}`, {
      method: "DELETE",
    });
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message);
    error.code = data.code;
    throw error;
  }
  return data;
}

async function getWatchedEpisodes(historyItemId) {
  // // await new Promise((resolve) => setTimeout(resolve, 2000));
  const url = `/api/history/watched-episodes/${historyItemId}`;
  return requestFromApi(url);
}

async function getWatchedEpisodesForSeason(seasonNumber) {
  const url = `/api/history/episode-watches/season/${seasonNumber}`;
  return requestFromApi(url);
}

async function getHistoryItem(historyItemId) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const url = `/api/history/items/${historyItemId}?timeZone=${timeZone}`;
  return requestFromApi(url);
}

async function getEpisodeWatches(episodeId) {
  const url = `/api/history/episode-watches/${episodeId}`;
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
