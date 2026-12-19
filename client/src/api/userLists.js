import { requestFromApi } from "./apiClient";

async function getUserLists() {
  const url = "/lists";
  return requestFromApi(url);
}

async function getUserList(slug, token) {
  const url = `/lists/${slug}/items?cursor=${token}`;
  return requestFromApi(url);
}

export { getUserList, getUserLists };
