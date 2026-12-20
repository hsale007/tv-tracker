import { format } from "date-fns";

function isMediaReleased(releaseDate) {
  return format(new Date(), `yyyy-MM-dd`) >= releaseDate;
}

function getRandomMediaItem(lists) {
  const randomList = Math.floor(Math.random() * lists.length);
  const listItems = lists[randomList].listItems.filter(
    (item) => item.media.backdropPath && item.media.backdropPath !== "",
  );
  const randomBackdrop = Math.floor(Math.random() * listItems.length);
  return listItems[randomBackdrop].media;
}

export { isMediaReleased, getRandomMediaItem };
