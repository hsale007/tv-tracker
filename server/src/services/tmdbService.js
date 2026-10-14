import {
  normalizeTMDBMediaCard,
  normalizeTMDBType,
  normalizeType,
  normalizeTMDBMovieDetails,
  normalizeTMDBMediaCast,
  normalizeTMDBShowDetails,
  normalizeEpisodeInfo,
} from "../utils/normalizeMedia.js";

const BASE_URL = process.env.TMDB_API_URL;
const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `${process.env.TMDB_ACCESS_TOKEN}`,
  },
};

// DISCOVERY LISTS
const discoveryEndpoints = {
  trending_movies: {
    endpoint: "trending/movie/week",
    title: "Trending Movies",
    type: "movie",
    slug: "movie/trending",
  },
  trending_shows: {
    endpoint: "trending/tv/week",
    title: "Trending Shows",
    type: "tv",
    slug: "show/trending",
  },
  popular_movies: {
    endpoint: "movie/popular",
    title: "Popular Movies",
    type: "movie",
    slug: "movie/popular",
  },
  popular_shows: {
    endpoint: "tv/popular",
    title: "Popular Shows",
    type: "tv",
    slug: "show/popular",
  },
  top_rated_shows: {
    endpoint: "tv/top_rated",
    title: "Top Rated Shows",
    type: "tv",
    slug: "show/top_rated",
  },
  now_playing_movies: {
    endpoint: "movie/now_playing",
    title: "Movies Playing Now",
    type: "movie",
    slug: "movie/now_playing",
  },
};

const topSearchEndpoints = {
  trending_media_week: {
    endpoint: "trending/all/week",
    title: "Trending Searches",
    type: "multi",
    slug: "search/trending",
  },
  trending_movies_week: {
    endpoint: "trending/movie/week",
    title: "Trending Searches",
    type: "movie",
    slug: "search/trending",
  },
  trending_shows_week: {
    endpoint: "trending/tv/week",
    title: "Trending Searches",
    type: "tv",
    slug: "search/trending",
  },
};

const errorStatus = (responseStatus) => {
  const error = new Error();

  switch (responseStatus) {
    case 401:
      error.message = "TMDB API Access Not Allowed";
      error.status = 401;
      break;
    case 404:
      error.message = "Can't find anything by that query";
      error.status = 404;
      break;
    case 429:
      error.message = "Too many requests";
      error.status = 429;
      break;
    default:
      error.message = "Something went wrong";
      error.status = 500;
  }
  throw error;
};

async function search(query, page = 1, type = "multi") {
  let response;
  try {
    response = await fetch(
      `${BASE_URL}/search/${type}?query=${query}&page=${page}`,
      options,
    );
  } catch {
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }

  if (!response.ok) {
    errorStatus(response.status);
  }
  const data = await response.json();
  return {
    listItems: normalizeTMDBMediaCard(data.results, type),
    hasMore: data.total_pages ? data.total_pages > page : false,
  };
}

async function getEpisodeInfo(showId, episodeNumber, seasonNumber) {
  let response;
  try {
    response = await fetch(
      `${BASE_URL}/tv/${showId}/season/${seasonNumber}/episode/${episodeNumber}`,
      options,
    );
  } catch {
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }

  if (!response.ok) {
    errorStatus(response.status);
  }
  const data = await response.json();
  return {
    ...normalizeEpisodeInfo(data),
  };
}

const getAllShowEpisodes = async (id, type, seasons) => {
  if (!seasons)
    throw new Error("Internal Server Error. Please try again later");
  const responses = await Promise.allSettled(
    seasons.map((season) =>
      fetch(
        `${BASE_URL}/${type}/${id}/season/${season.season_number}`,
        options,
      ),
    ),
  );
  const validResponses = responses.filter(
    (res) => res.status === "fulfilled" && res.value.ok,
  );
  if (validResponses.length === 0) {
    const httpError = responses.find((res) => res.status === "fulfilled");
    if (httpError) {
      errorStatus(httpError.value.status);
    }
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }
  const data = await Promise.all(
    validResponses
      .filter((res) => res.status === "fulfilled")
      .map((res) => res.value.json()),
  );
  return data;
};

async function getMediaItem(id, type) {
  const finalType = normalizeTMDBType(type);
  console.log(id, finalType);
  let response;
  try {
    // TMDB stores age ratings in content_ratings for shows and release_dates for movies
    response = await fetch(
      `${BASE_URL}/${finalType}/${id}?append_to_response=${finalType === "tv" ? "content_ratings" : finalType === "movie" ? "release_dates" : ""},videos`,
      options,
    );
  } catch {
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    errorStatus(response.status);
  }

  const data = await response.json();
  // // //
  return {
    ...(finalType === "movie"
      ? normalizeTMDBMovieDetails([data], normalizeType(finalType))
      : finalType === "tv"
        ? normalizeTMDBShowDetails(
            [data],
            normalizeType(finalType),
            await getAllShowEpisodes(id, finalType, data?.seasons),
          )
        : [])[0],
  };
}

async function getMediaItemCast(id, type) {
  let finalType = normalizeTMDBType(type);
  let response;
  try {
    response = await fetch(`${BASE_URL}/${finalType}/${id}/credits`, options);
  } catch {
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    errorStatus(response.status);
  }

  const data = await response.json();
  const cast = normalizeTMDBMediaCast([...data.cast, ...data.crew]);
  return cast;
}

async function getLists() {
  const responses = await Promise.allSettled(
    Object.values(discoveryEndpoints).map((list) =>
      fetch(`${BASE_URL}/${list.endpoint}`, options),
    ),
  );

  const validResponses = Object.keys(discoveryEndpoints)
    .map((key, i) => [key, responses[i]])
    .filter(
      (endPoint) => endPoint[1].status === "fulfilled" && endPoint[1].value.ok,
    );
  if (!validResponses.length) {
    const httpError = responses.find((res) => res.status === "fulfilled");
    if (httpError) errorStatus(httpError.value.status);
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }
  const data = (
    await Promise.all(
      validResponses.map((endPoint) => endPoint[1].value.json()),
    )
  ).map((data, i) => [validResponses[i][0], data]);

  const listResults = data.map(([key, data]) => ({
    title: discoveryEndpoints[key].title,
    type: discoveryEndpoints[key].type,
    slug: discoveryEndpoints[key].slug,
    listItems: normalizeTMDBMediaCard(
      data?.results,
      discoveryEndpoints[key].type,
    ),
  }));
  return listResults;
}

async function getList(key, page = 1) {
  const endpoint = discoveryEndpoints[key] || topSearchEndpoints[key];
  if (!endpoint) {
    const error = new Error("Could not find this list");
    error.status = 404;
    throw error;
  }

  let response;
  try {
    response = await fetch(
      `${BASE_URL}/${endpoint.endpoint}?page=${page}`,
      options,
    );
  } catch {
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    errorStatus(response.status);
  }
  const data = await response.json();
  // // // //
  return {
    title: endpoint.title,
    type: endpoint.type,
    slug: endpoint.slug,
    listItems: normalizeTMDBMediaCard(data.results, endpoint.type),
    hasMore: data.total_pages > page,
  };
}

async function getCollection(collectionId) {
  if (!collectionId || isNaN(collectionId)) {
    const error = new Error("Need to provide a valid collection id");
    error.status = 404;
    throw error;
  }
  const id = parseInt(collectionId);
  let response;
  try {
    response = await fetch(`${BASE_URL}/collection/${id}`, options);
  } catch {
    const error = new Error("Could not reach TMDB");
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    errorStatus(response.status);
  }
  const data = await response.json();
  return {
    title: data.name,
    id: data.id,
    listItems: normalizeTMDBMediaCard(data.parts),
  };
}

export {
  search,
  getMediaItem,
  getLists,
  getList,
  getMediaItemCast,
  getCollection,
  getEpisodeInfo,
};
