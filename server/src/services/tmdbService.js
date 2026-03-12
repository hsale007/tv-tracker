const BASE_URL = process.env.TMDB_API_URL;
const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `${process.env.TMDB_ACCESS_TOKEN}`,
  },
};

const endpoints = {
  trending_movies: {
    endpoint: "trending/movie/week",
    title: "Trending Movies",
  },
  trending_shows: {
    endpoint: "trending/tv/week",
    title: "Trending Shows",
  },
  popular_movies: {
    endpoint: "movie/popular",
    title: "Popular Movies",
  },
  popular_shows: {
    endpoint: "tv/popular",
    title: "Popular Shows",
  },
  top_rated_shows: {
    endpoint: "tv/top_rated",
    title: "Top Rated Shows",
  },
  now_playing_movies: {
    endpoint: "movie/now_playing",
    title: "Movies Playing Now",
  },
};

async function search(query, type = "multi") {
  try {
    const response = await fetch(
      `${BASE_URL}/search/${type}?query=${query}`,
      options,
    );
    if (!response.ok) {
      throw new Error(response.status);
      //     throw new Error("TMDB API Access Not Allowed");
      //   else if (response.status === 404)
      //     res.status(404).json({ message: "Can't find anything by that query" });
      //   else res.status(502).json({ message: "Bad Gateway" });
    }
    const data = await response.json();
    return data.results
      .toSpliced(data.total_results > 50 ? 50 : data.total_results)
      .map((item) => ({
        title: item.title || item.name,
        id: item.id,
        posterPath: item.poster_path,
        releaseDate: item.release_date || item.first_air_date,
        type: item.media_type || type === "tv" ? "show" : "movie",
      }));
  } catch (error) {
    throw error;
  }
}

async function getMediaItem(id, type) {
  try {
    const response = await fetch(`${BASE_URL}/${type}/${id}`, options);
    if (!response.ok) throw new Error(response.status);
    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

async function getLists() {
  // get multiple lists from TMDB to display on homepage
  // TRENDING - MOVIES/SHOWS WEEKLY
  // POPULAR - MOVIES/SHOWS
  // MOVIES NOW PLAY
  // SERIES TOP RATED

  try {
    const responses = await Promise.all(
      Object.values(endpoints).map((list) =>
        fetch(`${BASE_URL}/${list.endpoint}`, options),
      ),
    );
    const data = await Promise.all(
      responses.map((res) => {
        if (!res.ok) throw new Error({ status: res.status });
        return res.json();
      }),
    );

    const listResults = Object.keys(endpoints).map((endpoint, i) => ({
      title: endpoints[endpoint].title,
      items: data[i].results
        .toSpliced(data[i].total_results > 50 ? 50 : data[i].total_results)
        .map((item) => ({
          title: item.title || item.name,
          id: item.id,
          posterPath: item.poster_path,
          releaseDate: item.release_date || item.first_air_date,
          type: endpoints[endpoint].title.includes("movie") ? "movie" : "show",
        })),
    }));
    return listResults;
  } catch (error) {
    throw error;
  }
}

async function getList(key) {
  try {
    if (!endpoints[key]) throw new Error({ status: 404 });
    const response = await fetch(
      `${BASE_URL}/${endpoints[key].endpoint}`,
      options,
    );
    const data = await response.json();
    console.log(data.tota_results);
    return {
      title: endpoints[key].title,
      data: data.results
        .toSpliced(data.total_results > 50 ? 50 : data.total_results)
        .map((item) => ({
          title: item.title || item.name,
          id: item.id,
          posterPath: item.poster_path,
          releaseDate: item.release_date || item.first_air_date,
          type: endpoints[key].title.includes("movie") ? "movie" : "show",
        })),
    };
  } catch (error) {
    throw error;
  }
}

export { search, getMediaItem, getLists, getList };
