import { getFromApi } from "./apiClient";

export default async function getUserLists() {
  const url = "/api/lists";
  return getFromApi(url);
}
