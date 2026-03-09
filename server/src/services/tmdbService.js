const BASE_URL = process.env.TMDB_API_URL;
const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `${process.env.TMDB_ACCESS_TOKEN}`,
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
    console.log(data);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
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

export { search, getMediaItem };
