import { requestFromApi } from "./apiClient";

async function discoverLists() {
  const url = "/discovery";
  return requestFromApi(url);
}

async function discoverList(type, listName, time, page = 1) {
  const url = `/discovery/${type}/${listName}/${time}?page=${page}`;
  return requestFromApi(url);
}

async function search(type, query, page = 1) {
  const url = `/search?type=${type}&query=${query}&page=${page}`;
  return requestFromApi(url);
}

async function mediaItem(type, id) {
  const url = `/discovery/tmdb/${type}/${id}`;
  return requestFromApi(url);
}

async function collectionList(id) {
  const url = `/discovery/tmdb/collection/${id}`;
  return requestFromApi(url);
}

export { discoverLists, discoverList, search, mediaItem, collectionList };
