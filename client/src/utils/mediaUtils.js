import { format } from "date-fns";

function isMediaReleased(releaseDate) {
  return format(new Date(), `yyyy-MM-dd`) >= releaseDate;
}

export { isMediaReleased };
