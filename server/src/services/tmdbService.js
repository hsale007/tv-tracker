import { error } from "node:console";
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

const searchEndpoint = {
  trending_search: {
    endpoint: "trending/all/week",
    title: "Trending Searches",
    type: "multi",
    slug: "search/trending",
  },
};

const errorStatus = (response) => {
  const error = new Error();

  switch (response.status) {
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
      error.message = "Bad Gateway";
      error.status = 502;
  }
  throw error;
};

async function search(query, page = 1, type = "multi") {
  try {
    const response = await fetch(
      `${BASE_URL}/search/${type}?query=${query}&page=${page}`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return {
      listItems: normalizeTMDBMediaCard(data.results, type),
      hasMore: data.total_pages ? data.total_pages >= page : false,
    };
  } catch (error) {
    throw error;
  }
}

async function getEpisodeInfo(showId, episodeNumber, seasonNumber) {
  try {
    const response = await fetch(
      `${BASE_URL}/tv/${showId}/season/${seasonNumber}/episode/${episodeNumber}`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return {
      ...normalizeEpisodeInfo(data),
    };
  } catch (error) {
    throw error;
  }
}

const getAllShowEpisodes = async (id, type, seasons) => {
  if (!seasons)
    throw new Error("Internal Server Error. Please try again later");
  try {
    const responses = await Promise.allSettled(
      seasons.map((season) =>
        fetch(
          `${BASE_URL}/${type}/${id}/season/${season.season_number}`,
          options,
        ),
      ),
    );
    const rows = responses.filter((res) => res.status === "rejected");
    if (rows.length !== 0) errorStatus(rows[0]);
    const data = await Promise.all(
      responses
        .filter((res) => res.status === "fulfilled")
        .map((res) => res.value.json()),
    );
    return data;
  } catch (error) {
    throw error;
  }
};

async function getMediaItem(id, type) {
  const finalType = normalizeTMDBType(type);
  try {
    const response = await fetch(
      `${BASE_URL}/${finalType}/${id}?append_to_response=${finalType === "tv" ? "content_ratings" : finalType === "movie" ? "release_dates" : ""},videos`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }

    const data = await response.json();
    return {
      id,
      type,
      ...(finalType === "movie"
        ? normalizeTMDBMovieDetails([data], normalizeType(finalType))
        : finalType === "tv"
          ? normalizeTMDBShowDetails([data], normalizeType(finalType), [
              await getAllShowEpisodes(id, finalType, data?.seasons),
            ])
          : [])[0],
    };
  } catch (error) {
    throw error;
  }
}

async function getMediaItemCast(id, type) {
  let finalType = normalizeTMDBType(type);
  try {
    const response = await fetch(
      `${BASE_URL}/${finalType}/${id}/credits`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }

    const data = await response.json();
    const cast = normalizeTMDBMediaCast([...data.cast, ...data.crew]).filter(
      (item) =>
        item.character ||
        item.job?.toLowerCase() === "writer" ||
        item.job?.toLowerCase() === "director" ||
        item.job?.toLowerCase() === "screenplay",
    );
    return {
      cast,
    };
  } catch (error) {
    throw error;
  }
}

async function getLists() {
  try {
    const responses = await Promise.allSettled(
      Object.values(discoveryEndpoints).map((list) =>
        fetch(`${BASE_URL}/${list.endpoint}`, options),
      ),
    );
    const rows = responses.filter((res) => res.status === "fulfilled");
    if (rows.length === 0) errorStatus(responses[0]);
    const data = await Promise.all(rows.map((res) => res.value.json()));
    console.log(data[0].results);
    const listResults = Object.keys(discoveryEndpoints).map((key, i) => ({
      title: discoveryEndpoints[key].title,
      type: discoveryEndpoints[key].type,
      slug: discoveryEndpoints[key].slug,
      listItems: normalizeTMDBMediaCard(
        data[i].results,
        discoveryEndpoints[key].type,
      ),
    }));
    return listResults;
  } catch (error) {
    throw error;
  }
}

async function getList(key, page = 1) {
  const endpoint = discoveryEndpoints[key] || searchEndpoint[key];
  try {
    if (!endpoint) {
      const error = new Error("Could not find this list");
      error.status = 404;
      throw error;
    }
    const response = await fetch(
      `${BASE_URL}/${endpoint.endpoint}?page=${page}`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return {
      title: endpoint.title,
      type: endpoint.type,
      slug: endpoint.slug,
      listItems: normalizeTMDBMediaCard(data.results, endpoint.type).filter(
        (mediaItem) => mediaItem.type === "show" || mediaItem.type === "movie",
      ),
      hasMore: data.total_pages ? data.total_pages >= page : false,
    };
  } catch (error) {
    throw error;
  }
}

async function getCollection(collectionId) {
  try {
    if (!collectionId || isNaN(collectionId)) {
      const error = new Error("Need to provide a valid collection id");
      error.status = 404;
      throw error;
    }
    const id = parseInt(collectionId);
    const response = await fetch(`${BASE_URL}/collection/${id}`, options);
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return {
      title: data.name,
      id: data.id,
      listItems: normalizeTMDBMediaCard(data.parts),
    };
  } catch (error) {
    throw error;
  }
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
