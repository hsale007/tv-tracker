export default function getMediaType(type) {
  return type === "movies"
    ? "movie"
    : type === "shows" || type === "show"
      ? "tv"
      : type;
}
