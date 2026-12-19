import { requestFromApi } from "./apiClient";

async function addListItem({ mediaType, tmdbId, listSlug }) {
  return requestFromApi(`/lists/${listSlug}/items/${mediaType}/${tmdbId}`, {
    method: "POST",
  });
}

async function removeListItem({ listItemId }) {
  return requestFromApi(`/lists/items/${listItemId}`, { method: "DELETE" });
}

export { addListItem, removeListItem };
