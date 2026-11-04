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
  const set = new Set(
    userLists.data.data
      .filter((list) =>
        list.listItems.find((item) => {
          return item.media.tmdbId === tmdbId && item.media.type === type;
        }),
      )
      .map((list) => list.slug),
  );
  console.log(set);
  return set;
}

export { isInList, mediaLists };
