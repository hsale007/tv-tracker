import {
  normalizeTMDBMedia,
  normalizeTMDBType,
  normalizeType,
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
const endpoints = {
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

const errorStatus = (response) => {
  if (response.status === 401) {
    const error = new Error("TMDB API Access Not Allowed");
    error.status = 401;
    throw error;
  } else if (response.status === 404) {
    const error = new Error("Can't find anything by that query");
    error.status = 404;
    throw error;
  } else {
    const error = new Error("Bad Gateway");
    error.status = 502;
    throw error;
  }
};

async function search(query, type = "multi") {
  try {
    const response = await fetch(
      `${BASE_URL}/search/${type}?query=${query}`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return normalizeTMDBMedia(data.results, type);
  } catch (error) {
    throw error;
  }
}

async function getMediaItem(id, type) {
  let finalType = normalizeTMDBType(type);
  try {
    const response = await fetch(`${BASE_URL}/${finalType}/${id}`, options);
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return normalizeTMDBMedia([data], normalizeType(finalType));
  } catch (error) {
    throw error;
  }
}

async function getLists() {
  try {
    const responses = await Promise.allSettled(
      Object.values(endpoints).map((list) =>
        fetch(`${BASE_URL}/${list.endpoint}`, options),
      ),
    );
    const rows = responses.filter((res) => res.status === "fulfilled");
    if (rows.length === 0) errorStatus(responses[0]);
    const data = await Promise.all(rows.map((res) => res.value.json()));
    const listResults = Object.keys(endpoints).map((key, i) => ({
      title: endpoints[key].title,
      type: endpoints[key].type,
      slug: endpoints[key].slug,
      listItems: normalizeTMDBMedia(data[i].results, endpoints[key].type),
    }));
    return listResults;
  } catch (error) {
    throw error;
  }
}

async function getList(key) {
  try {
    if (!endpoints[key]) {
      const error = new Error("Could not find this list");
      error.status = 404;
      throw error;
    }
    const response = await fetch(
      `${BASE_URL}/${endpoints[key].endpoint}`,
      options,
    );
    if (!response.ok) {
      errorStatus(response);
    }
    const data = await response.json();
    return {
      title: endpoints[key].title,
      type: endpoints[key].type,
      slug: endpoints[key].slug,
      listItems: normalizeTMDBMedia(data.results, endpoints[key].type),
    };
  } catch (error) {
    throw error;
  }
}

export { search, getMediaItem, getLists, getList };
