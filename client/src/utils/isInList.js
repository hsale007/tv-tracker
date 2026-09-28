import getMediaType from "../utils/getMediaType";
function isInList(lists, slug, tmdbId, type) {
  if (!lists) return;
  const list = lists.find((list) => list.slug === slug);
  if (!list) return false;
  return (
    list["listItems"].filter((item) => {
      return item.tmdbId === tmdbId && item.type === getMediaType(type);
    }).length !== 0
  );
}

function mediaLists(userLists, id, type) {
  if (!userLists.data?.data) return null;
  return userLists.data?.data.filter((list) =>
    list.listItems.find((item) => {
      return item.tmdbId === id && item.type === type;
    }),
  );
}

export { isInList, mediaLists };
