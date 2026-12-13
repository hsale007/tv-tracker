import { requestFromApi } from "./apiClient";

async function discoverLists() {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  const url = "/api/discovery";
  return requestFromApi(url);
}

async function discoverList(type, listName, time, page = 1) {
  await new Promise((resolve) => setTimeout(resolve, 3000));
  const url = `/api/discovery/${type}/${listName}/${time}?page=${page}`;
  return requestFromApi(url);
}

async function search(type, query, page = 1) {
  // throw new Error();
  const url = `/api/search?type=${type}&query=${query}&page=${page}`;
  console.log("in search: ", url);
  return requestFromApi(url);
}

async function mediaItem(type, id) {
  const url = `/api/discovery/tmdb/${type}/${id}`;
  return requestFromApi(url);
}

async function collectionList(id) {
  const url = `/api/discovery/tmdb/collection/${id}`;
  return requestFromApi(url);
}

export { discoverLists, discoverList, search, mediaItem, collectionList };
