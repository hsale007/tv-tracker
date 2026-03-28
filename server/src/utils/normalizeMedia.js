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

function normalizeTMDBMediaCard(listItems, mediaType) {
  if (!listItems) return {};
  return listItems.map((item) => ({
    id: item.id,
    title: item.title || item.name,
    type:
      mediaType === "multi"
        ? normalizeType(item.media_type)
        : normalizeType(mediaType),
    releaseDate: item.release_date || item.first_air_date,
    posterPath: item.poster_path,
    backdropPath: item.backdrop_path,
    popularity: item.popularity || null,
    originCountry:
      item.origin_country?.length > 0 ? item.origin_country[0] : null,
  }));
}

const getAgeRating = (releaseDate, certifications, originCountry) => {
  if (!certifications) return "N/A";
  let certification;
  certification = certifications.results
    .find((country) => country.iso_3166_1 === "US")
    ?.release_dates.find(
      (obj) =>
        obj.release_date.split("T")[0] === releaseDate && obj.certification,
    )?.certification;
  if (certification) return certification;

  certification = certifications.results
    .find((country) => country.iso_3166_1 === "US")
    ?.release_dates.find((obj) => obj.certification)?.certification;
  if (certification) return certification;

  certification = certifications.results
    .find((country) => country.iso_3166_1 === originCountry)
    ?.release_dates.find(
      (obj) =>
        obj.release_date.split("T")[0] === releaseDate && obj.certification,
    )?.certification;
  if (certification) return certification;

  certification = certifications.results
    .find((country) => country.iso_3166_1 === originCountry)
    ?.release_dates.find((obj) => obj.certification)?.certification;
  if (certification) return certification;

  return "N/A";
};

function normalizeTMDBMediaDetails(listItems, mediaType) {
  if (!listItems) return {};
  return listItems.map((item) => ({
    ...normalizeTMDBMediaCard([item], mediaType)[0],
    overview: item.overview,
    budget: item.budget,
    genres: item.genres,
    imdbId: item.imdb_id,
    language: item.original_language,
    productionCompanies: item.production_companies,
    revenue: item.revenue,
    runtime: item.runtime,
    ageRating: getAgeRating(
      item.release_date || item.first_air_date,
      item.release_dates,
      item.origin_country.length > 0 ? item.origin_country[0] : null,
    ),
    status: item.status,
  }));
}

function normalizeTMDBMediaCast(listItems) {
  if (!listItems) return {};
  return listItems.map((item) => ({
    id: item.id,
    name: item.name,
    profilePath: item.profile_path,
    profile: item.cast_id,
    rank: item.order,
    character: item.character,
    job: item.job,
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
  normalizeTMDBMediaCard,
  normalizeTMDBType,
  normalizeType,
  normalizeUserLists,
  normalizeTMDBMediaDetails,
  normalizeTMDBMediaCast,
};
