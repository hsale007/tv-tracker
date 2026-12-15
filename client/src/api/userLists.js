import { requestFromApi } from "./apiClient";

async function getUserLists() {
  // throw new Error();
  // await new Promise((resolve) => setTimeout(resolve, 2000));
  const url = "/api/lists";
  return requestFromApi(url);
}

async function getUserList(slug, token) {
  const url = `/api/lists/${slug}/items?cursor=${token}`;
  return requestFromApi(url);
}

export { getUserList, getUserLists };
