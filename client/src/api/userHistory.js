import { getFromApi } from "./apiClient";

async function getHistory() {
  const url = "/api/history";
  return getFromApi(url);
}

async function getRecentlyWatched() {
  const url = "/api/history/recently-watched";
  return getFromApi(url);
}

async function getNextUp() {}

async function addMediaToHistory({ type, tmdbId, dateInfo }) {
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
  if (!response.ok) throw new Error(data.message);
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
  if (!response.ok) throw new Error(data.message);
  return data;
}

export {
  getRecentlyWatched,
  getNextUp,
  getHistory,
  addMediaToHistory,
  addSeasonToHistory,
};
