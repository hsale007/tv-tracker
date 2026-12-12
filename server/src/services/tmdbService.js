import {
  normalizeTMDBMediaCard,
  normalizeFromTMDBType,
  normalizeToTMDBType,
  normalizeTMDBMovieDetails,
  normalizeTMDBMediaCast,
  normalizeTMDBShowDetails,
  normalizeEpisodeInfo,
  getMediaCards,
} from "../utils/normalizeMedia.js";
import { AppError } from "../utils/AppError.js";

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

const fetchTmdb = async (url) => {
  const signal = AbortSignal.timeout(10000);
  let response;
  try {
    response = await fetch(url, {
      ...options,
      signal,
    });
  } catch (error) {
    if (signal.aborted && signal.reason?.name === "TimeoutError")
      throw new AppError("TMDB request timed out", 504, "TMDB_TIMEOUT");
    throw new AppError("Could not reach TMDB", 503, "TMDB_NETWORK_ERROR");
  }

  if (!response.ok) throw new AppError("Could not get data", 502);

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (signal.aborted && signal.reason?.name === "TimeoutError")
      throw new AppError("TMDB request timed out", 504, "TMDB_TIMEOUT");
    throw new AppError("Unable to read TMDB response", 502);
  }

  return data;
};

async function getLists() {
  const promises = Object.values(discoveryEndpoints).map(async (list) => {
    const data = await fetchTmdb(`${BASE_URL}/${list.endpoint}`);
    return {
      title: list.title,
      type: list.type,
      slug: list.slug,
      listItems: getMediaCards(data.results, list.type),
    };
  });

  const results = await Promise.allSettled(promises);

  const listResults = results
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);

  if (!listResults.length) {
    const allTimedOut = results.every(
      (result) => result.status === "rejected" && result.reason?.status === 504,
    );

    if (allTimedOut) throw new AppError("TMDB request timed out", 504);
    throw new AppError("Unable to retrieve discovery lists", 502);
  }

  return listResults;
}

async function getList(key, page = 1) {
  const endpoint = discoveryEndpoints[key] || topSearchEndpoints[key];
  if (!endpoint)
    throw new AppError(
      "Could not find this list",
      404,
      "DISCOVERY_LIST_NOT_FOUND",
    );

  const data = await fetchTmdb(`${BASE_URL}/${endpoint.endpoint}?page=${page}`);

  return {
    title: endpoint.title,
    type: endpoint.type,
    slug: endpoint.slug,
    listItems: getMediaCards(data.results, endpoint.type),
    hasMore: data.total_pages > page,
  };
}

async function getCollection(collectionId) {
  const data = await fetchTmdb(
    `${BASE_URL}/collection/${parseInt(collectionId)}`,
  );

  return {
    title: data.name,
    id: data.id,
    listItems: getMediaCards(data.parts),
  };
}

async function search(query, page = 1, type = "media") {
  const finalType = normalizeToTMDBType(type);
  console.log(`${BASE_URL}/search/${finalType}?query=${query}&page=${page}`);
  console.log({ finalType });
  const data = await fetchTmdb(
    `${BASE_URL}/search/${finalType}?query=${query}&page=${page}`,
  );

  return {
    listItems: getMediaCards(data.results, type),
    hasMore: data.total_pages ? data.total_pages > page : false,
  };
}

async function getEpisodeInfo(showId, episodeNumber, seasonNumber) {
  const data = await fetchTmdb(
    `${BASE_URL}/tv/${showId}/season/${seasonNumber}/episode/${episodeNumber}`,
  );
  return {
    ...normalizeEpisodeInfo(data),
  };
}

const getAllShowEpisodes = async (id, type, seasons) => {
  console.log(seasons);
  if (!seasons) throw new AppError("Couldn't get the needed info", 400);
  const promises = seasons.map((season) =>
    fetchTmdb(
      `${BASE_URL}/${type}/${id}/season/${season.season_number}`,
      options,
    ),
  );

  const results = await Promise.allSettled(promises);

  const seasonResults = results
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);

  if (!seasonResults.length) {
    const allTimedOut = results.every(
      (result) => result.status === "rejected" && result.reason?.status === 504,
    );

    if (allTimedOut) throw new AppError("TMDB request timed out", 504);
    throw new AppError("Unable to retrieve show epiosdes", 502);
  }
  return seasonResults;
};

async function getMediaItem(tmdbId, mediaType) {
  const tmdbType = normalizeToTMDBType(mediaType);
  console.log(tmdbType);
  const data = await fetchTmdb(
    `${BASE_URL}/${tmdbType}/${tmdbId}?append_to_response=${tmdbType === "tv" ? "content_ratings" : tmdbType === "movie" ? "release_dates" : ""},videos`,
  );

  if (!data) throw new AppError("Could not retrive media item", 400);

  if (mediaType === "movie") return normalizeTMDBMovieDetails(data, mediaType);
  if (mediaType === "show") {
    const episodes = await getAllShowEpisodes(tmdbId, tmdbType, data.seasons);
    if (!episodes) throw new AppError("Could not get episodes", 400);
    return normalizeTMDBShowDetails(data, mediaType, episodes);
  }
}

async function getMediaItemCast(tmdbId, mediaType) {
  const tmdbType = normalizeToTMDBType(mediaType);
  const data = await fetchTmdb(`${BASE_URL}/${tmdbType}/${tmdbId}/credits`);
  const cast = normalizeTMDBMediaCast([...data.cast, ...data.crew]);
  return cast;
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
