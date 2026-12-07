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
    (item) => item?.media.type === "show" || item?.media.type === "movie",
  );
};

function normalizeTMDBMediaCard(listItems, mediaType = "multi") {
  if (!listItems) return [];

  return filterList(
    listItems.map((item) => ({
      media: {
        tmdbId: item.id,
        title: item.title || item.name,
        // TMDB uses release_date for movies and first_air_date for shows
        releaseDate: item.release_date || item.first_air_date,
        posterPath: item.poster_path,
        backdropPath: item.backdrop_path,
        popularity: item.popularity || null,
        type:
          mediaType === "multi"
            ? normalizeType(item.media_type)
            : normalizeType(mediaType),
      },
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

/*
 * Finds age rating for movie
 * US + releaseDate, US only, origin country + release date, origin country only,
 * otherwise find anything
 */
const getAgeRatingMovie = (releaseDate, certifications, originCountry) => {
  if (!certifications) return "N/A";
  let certification;
  // try to find age rating from the US and corressponding to actual release date
  certification = certifications.results
    .find((country) => country.iso_3166_1 === "US")
    ?.release_dates.find(
      (obj) =>
        obj.release_date.split("T")[0] === releaseDate && obj.certification,
    )?.certification;
  if (certification) return certification;

  //try to find any certification in the US
  certification = certifications.results
    .find((country) => country.iso_3166_1 === "US")
    ?.release_dates.find((obj) => obj.certification)?.certification;
  if (certification) return certification;

  //try to find certification from release country and corresponds to release date
  certification = certifications.results
    .find((country) => country.iso_3166_1 === originCountry)
    ?.release_dates.find(
      (obj) =>
        obj.release_date.split("T")[0] === releaseDate && obj.certification,
    )?.certification;
  if (certification) return certification;

  //try to find any certification from release country
  certification = certifications.results
    .find((country) => country.iso_3166_1 === originCountry)
    ?.release_dates.find((obj) => obj.certification)?.certification;
  if (certification) return certification;

  //find any certification
  certification = certifications.results
    .flatMap((country) => country.release_dates || [])
    .find((release) => release.certification)?.certification;
  return certification || "N/A";
};

/*
 * Finds age rating for movie
 * US, origin country or otherwise find anything
 */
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
  return rating || "N/A";
};

/*
 * Finds trailer/tease for media
 * US + trailer, origin country + trailer, US + teaser, origin coutnry + teaser
 */
const getTrailer = (videos, originCountry) => {
  if (!videos?.results) return null;

  const findVideo = (country, type) => {
    const finalVideos = videos.results
      .filter((video) => video.type.toLowerCase() === type)
      .filter((video) => video.site.toLowerCase() === "youtube")
      .filter((video) => video.iso_3166_1 === country)
      .toSorted((a, b) => b.size - a.size);

    const official = finalVideos.filter((video) => video.official);

    if (official.length > 0) return official[0];
    if (finalVideos.length > 0) return finalVideos[0];
    return null;
  };

  return (
    findVideo("US", "trailer") ||
    findVideo(originCountry, "trailer") ||
    findVideo("US", "teaser") ||
    findVideo(originCountry, "teaser")
  );
};

const getFinalTrailer = (trailer) => {
  if (!trailer) return null;
  const { name, key, site, id, type } = trailer;
  return { name, key, site, id, type };
};

function normalizeTMDBMovieDetails(listItems, mediaType) {
  if (!listItems || listItems.length === 0) return {};
  return listItems.map((item) => ({
    ...normalizeTMDBMediaCard([item], mediaType)[0]["media"],
    overview: item.overview,
    budget: item.budget,
    genres: item.genres,
    imdbId: item.imdb_id,
    language: item.original_language,
    productionCompanies: item.production_companies,
    revenue: item.revenue,
    runtime: item.runtime,
    originCountry:
      item.origin_country?.length > 0 ? item.origin_country[0] : null,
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
    .filter((season) => season.seasonNumber !== 0)
    .map((season) => ({
      ...season,
      episodes: episodes.find(
        (curr) => curr.season_number === season.seasonNumber,
      ).episodes,
    }))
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
          tmdbId: id,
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
    ...normalizeTMDBMediaCard([item], mediaType)[0]["media"],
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
    originCountry:
      item.origin_country?.length > 0 ? item.origin_country[0] : null,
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
  if (!listItems) return [];
  return listItems
    .map((item) => ({
      id: item.id,
      name: item.name,
      profilePath: item.profile_path,
      profile: item.cast_id,
      rank: item.order,
      character: item.character,
      job: item.job || "Acting",
    }))
    .filter(
      (item) =>
        item.character ||
        item.job?.toLowerCase() === "writer" ||
        item.job?.toLowerCase() === "director" ||
        item.job?.toLowerCase() === "screenplay",
    );
}

function normalizeUserLists(listItems) {
  return listItems.map((listItem) => {
    const item = { ...listItem };
    const media = { ...item["media"] };
    const listSlug = { ...item["list"] };
    delete item.list;
    delete item.media;
    delete media.id;
    return {
      ...item,
      media,
      listSlug: listSlug["slug"],
    };
  });
}

function normalizeShowStatus(status) {
  switch (status) {
    case "Returning Series":
      return "returning";
    case "Planned":
      return "planned";
    case "In Production":
      return "in_production";
    case "Ended":
      return "ended";
    case "Pilot":
      return "pilot";
    default:
      return null;
  }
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
  normalizeShowStatus,
};
