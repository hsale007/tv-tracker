export function generateSlug(title, tmdbId) {
  return (
    title
      .toLowerCase()
      .replace(/-/g, " ")
      .trim()
      .replace(/[^a-zA-Z0-9]/g, " ")
      .replace(/\s+/g, "-") +
    "-" +
    tmdbId
  );
}
