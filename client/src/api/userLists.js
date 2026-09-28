import { getFromApi } from "./apiClient";

async function getUserLists() {
  const url = "/api/lists";
  return getFromApi(url);
}

async function getUserList(slug, page) {
  const url = `/api/lists/${slug}/items?page=${page}`;
  console.log(url);
  return getFromApi(url);
}

export { getUserList, getUserLists };
