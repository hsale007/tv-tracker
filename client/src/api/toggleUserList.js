import { requestFromApi } from "./apiClient";

async function addListItem({ mediaType, tmdbId, _isInList, listSlug }) {
  // await new Promise((resolve) => setTimeout(resolve, 2000));
  return requestFromApi(`/api/lists/${listSlug}/items/${mediaType}/${tmdbId}`, {
    method: "POST",
  });
}

async function removeListItem({ listItemId, _listSlug }) {
  return requestFromApi(`/api/lists/items/${listItemId}`, { method: "DELETE" });
}

export { addListItem, removeListItem };
