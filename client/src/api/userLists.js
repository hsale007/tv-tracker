import { getFromApi } from "./apiClient";

async function getUserLists() {
  const url = "/api/lists";
  return getFromApi(url);
}

async function getUserList(slug, token) {
  const url = `/api/lists/${slug}/items?cursor=${token}`;
  // // // console.log(token, url);
  return getFromApi(url);
}

export { getUserList, getUserLists };
