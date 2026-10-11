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

function mediaLists(userLists, tmdbId, type) {
  if (!userLists.data?.data) return null;
  return new Set(
    userLists.data.data
      .filter((list) =>
        list.listItems.find((item) => {
          return item.tmdbId === tmdbId && item.type === type;
        }),
      )
      .map((list) => list.slug),
  );
}

export { isInList, mediaLists };
