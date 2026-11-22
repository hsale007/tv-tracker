import { getFromApi } from "./apiClient";

async function getUserLists() {
  const url = "/api/lists";
  console.log("we dont need to be doing this");
  return getFromApi(url);
}

async function getUserList(slug, token) {
  const url = `/api/lists/${slug}/items?cursor=${token}`;
  return getFromApi(url);
}

export { getUserList, getUserLists };
