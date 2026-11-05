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

export { getRecentlyWatched, getNextUp, getHistory };
