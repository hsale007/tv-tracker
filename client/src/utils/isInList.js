import getMediaType from "../utils/getMediaType";
export default function isInList(lists, slug, tmdbId, type) {
  if (!lists) return;
  const list = lists.find((list) => list.slug === slug);
  if (!list) return false;
  return (
    list["listItems"].filter((item) => {
      return item.tmdbId === tmdbId && item.type === getMediaType(type);
    }).length !== 0
  );
}
