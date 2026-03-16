/*
MEDIA ITEM:
id, 
title,
posterPath,
releaseData,
backdrop
*/

function normalizeTMDBType(type) {
  return type === "show" || type === "shows"
    ? "tv"
    : type === "movies" || type === "film"
      ? "movie"
      : type;
}

function normalizeType(type) {
  return type === "tv" || type === "shows"
    ? "show"
    : type === "movies" || type === "film"
      ? "movie"
      : type;
}

function normalizeTMDBMedia(listItems, type) {
  if (!listItems) return {};
  return listItems.map((item) => ({
    id: item.id,
    title: item.title || item.name,
    type:
      type && type !== "multi"
        ? type
        : item.media_type
          ? item.media_type === "tv"
            ? "show"
            : "movie"
          : item.type === "tv"
            ? "show"
            : "movie",
    releaseDate: item.release_date || item.first_air_date,
    posterPath: item.poster_path,
    backdropPath: item.backdrop_path,
  }));
}

function normalizeUserLists(listItems) {
  return listItems.map((listItem) => {
    const item = { ...listItem };
    const media = { ...item["media"] };
    delete item.media;
    delete media.id;
    return {
      ...item,
      ...media,
    };
  });
}

export {
  normalizeTMDBMedia,
  normalizeTMDBType,
  normalizeType,
  normalizeUserLists,
};
