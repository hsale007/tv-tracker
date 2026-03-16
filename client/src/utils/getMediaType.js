export default function getMediaType(type) {
  return type === "movies"
    ? "movie"
    : type === "shows" || type === "tv"
      ? "show"
      : type;
}
