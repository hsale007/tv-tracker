import getMediaType from "../utils/getMediaType";

// TODO: MIGRATE THIS TO USERLIBRARY MAP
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

function mediaLibrary(userLists, tmdbId, type) {
  if (!userLists.data?.data.userLists) return null;
  const set = new Set(
    userLists.data.data.userLists
      .filter((list) =>
        list.listItems.find((item) => {
          return item.media.tmdbId === tmdbId && item.media.type === type;
        }),
      )
      .map((list) => list.slug),
  );
  return set;
}

export { isInList, mediaLibrary };
