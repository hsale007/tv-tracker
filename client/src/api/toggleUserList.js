import { requestFromApi } from "./apiClient";

async function addListItem({ mediaType, tmdbId, _isInList, listSlug }) {
  return requestFromApi(`/api/lists/${listSlug}/items/${mediaType}/${tmdbId}`, {
    method: "POST",
  });
}

async function removeListItem({ listItemId, _listSlug }) {
  return requestFromApi(`/api/lists/items/${listItemId}`, { method: "DELETE" });
}

export { addListItem, removeListItem };
