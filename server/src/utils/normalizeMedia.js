/*
 * Converts app media type into type used by TMDB
 */
function normalizeTMDBType(type) {
  return type === "show" || type === "shows"
    ? "tv"
    : type === "movies" || type === "film"
      ? "movie"
      : type;
}

/*
 * Converts TMDB media type into type used by app
 */
function normalizeType(type) {
  return type === "tv" || type === "shows"
    ? "show"
    : type === "movies" || type === "film"
      ? "movie"
      : type;
}

const filterList = (listItems) => {
  return listItems.filter(
    (item) => item.type === "show" || item.type === "movie",
  );
};

function normalizeTMDBMediaCard(listItems, mediaType = "multi") {
  if (!listItems) return [];
  return filterList(
    listItems.map((item) => ({
      id: item.id,
      title: item.title || item.name,
      type:
        mediaType === "multi"
          ? normalizeType(item.media_type)
          : normalizeType(mediaType),
      // TMDB uses release_date for movies and first_air_date for shows
      releaseDate: item.release_date || item.first_air_date,
      posterPath: item.poster_path,
      backdropPath: item.backdrop_path,
      popularity: item.popularity || null,
      originCountry:
        item.origin_country?.length > 0 ? item.origin_country[0] : null,
    })),
  );
}

function normalizeEpisodeInfo(episodeDetails) {
  if (!episodeDetails) return {};
  return {
    id: episodeDetails.id,
    releaseDate: episodeDetails.air_date,
    seasonNumber: episodeDetails.season_number,
    episodeNumber: episodeDetails.episode_number,
    stillPath: episodeDetails.still_path,
    runTime: episodeDetails.runtime,
    title: episodeDetails.name,
  };
}

const getAgeRatingMovie = (releaseDate, certifications, originCountry) => {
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

  certification = certifications.results.filter(
    (obj) => obj?.release_dates?.certification,
  )?.certification;
  if (certification) return certification;

  return "N/A";
};

const getAgeRatingShow = (contentRatings, originCountry) => {
  if (!contentRatings) return "N/A";
  let rating;
  rating = contentRatings.results.find(
    (country) => country.iso_3166_1 === "US",
  )?.rating;
  if (rating) return rating;

  rating = contentRatings.results.find(
    (country) => country.iso_3166_1 === originCountry,
  )?.rating;
  if (rating) return rating;

  rating = contentRatings.results.find((ratings) => ratings.rating)?.rating;
  if (rating) return rating;

  return "N/A";
};

const getTrailer = (videos, originCountry) => {
  if (!videos?.results) return null;

  const findTrailer = (country, type) => {
    const finalTrailers = videos.results
      .filter((video) => video.type.toLowerCase() === type)
      .filter((trailer) => trailer.site.toLowerCase() === "youtube")
      .toSorted((a, b) => b.size - a.size);
    const trailers = finalTrailers.filter(
      (trailer) => trailer.iso_3166_1 === country,
    );

    const official = trailers.filter((trailer) => trailer.official);

    if (official.length > 0) return official[0];
    if (trailers.length > 0) return trailers[0];
    return null;
  };

  return (
    findTrailer("US", "trailer") ||
    findTrailer(originCountry, "trailer") ||
    findTrailer("US", "teaser") ||
    findTrailer(originCountry, "teaser")
  );
};

const getFinalTrailer = (trailer) => {
  if (!trailer) return trailer;
  const { name, key, site, id, type } = trailer;
  return { name, key, site, id, type };
};

function normalizeTMDBMovieDetails(listItems, mediaType) {
  if (!listItems || listItems.length === 0) return {};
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
    ageRating: getAgeRatingMovie(
      item.release_date || item.first_air_date,
      item.release_dates,
      item.origin_country.length > 0 ? item.origin_country[0] : null,
    ),
    status: item.status,
    collection: item.belongs_to_collection
      ? {
          name: item.belongs_to_collection.name,
          id: item.belongs_to_collection.id,
        }
      : null,
    trailer: getFinalTrailer(
      getTrailer(
        item.videos,
        item.origin_country.length > 0 ? item.origin_country[0] : null,
      ),
    ),
  }));
}

//TODO: SIMPLIFY
const normalizeShowSeasons = (seasons, episodes) => {
  return seasons
    .map(
      ({
        id,
        air_date,
        episode_count,
        networks,
        overview,
        poster_path,
        season_number,
      }) => ({
        id,
        airDate: air_date,
        episodeCount: episode_count,
        networks,
        overview,
        posterPath: poster_path,
        seasonNumber: season_number,
      }),
    )
    .map((season) => ({
      ...season,
      episodes: episodes[0].find(
        (curr) => curr.season_number === season.seasonNumber,
      ).episodes,
    }))
    .filter((season) => season.seasonNumber !== 0)
    .map((season) => ({
      ...season,
      episodes: season.episodes.map(
        ({
          air_date,
          crew,
          episode_number,
          guest_stars,
          id,
          name,
          overview,
          runtime,
          season_number,
          still_path,
        }) => ({
          airDate: air_date,
          crew,
          episodeNumber: episode_number,
          guestStars: guest_stars.map(
            ({ id, character, name, profile_path }) => ({
              id,
              character,
              name,
              profilePath: profile_path,
            }),
          ),
          id,
          title: name,
          overview,
          runtime,
          seasonNumber: season_number,
          stillPath: still_path,
        }),
      ),
    }));
};

function normalizeTMDBShowDetails(listItems, mediaType, episodes) {
  if (!listItems) return {};
  return listItems.map((item) => ({
    ...normalizeTMDBMediaCard([item], mediaType)[0],
    overview: item.overview,
    createdBy: item.created_by.map(({ id, name, profile_path }) => ({
      id,
      name,
      profilePath: profile_path,
    })),
    genres: item.genres,
    language: item.original_language,
    productionCompanies: item.production_companies.map(
      ({ id, name, origin_country, logo_path }) => ({
        id,
        name,
        originCountry: origin_country,
        logoPath: logo_path,
      }),
    ),
    ageRating: getAgeRatingShow(
      item.content_ratings,
      item.origin_country.length > 0 ? item.origin_country[0] : null,
    ),
    status: item.status,
    seasonCount: item.number_of_seasons,
    episodeCount: item.number_of_episodes,
    seasons: normalizeShowSeasons(item.seasons, episodes),
    networks: item.networks,
    trailer: getFinalTrailer(
      getTrailer(
        item.videos,
        item.origin_country.length > 0 ? item.origin_country[0] : null,
      ),
    ),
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
  normalizeTMDBMovieDetails,
  normalizeTMDBMediaCast,
  normalizeTMDBShowDetails,
  normalizeEpisodeInfo,
};
