import getMediaType from "../utils/getMediaType";
export default function isInList(lists, slug, tmdbId, type) {
  if (!lists) return;
  const list = lists.find((list) => list.slug === slug);
  // console.log(list);
  if (!list) return false;
  return (
    list["listItems"].filter(({ media }) => {
      console.log(media);
      console.log(getMediaType(type));
      return media.tmdbId === tmdbId && media.type === getMediaType(type);
    }).length !== 0
  );
}
