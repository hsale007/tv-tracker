import { search as searchTMDB } from "../services/tmdbService.js";

async function search(req, res) {
  const { query, type } = req.query;
  if (!query) return res.status(422).json({ message: "Query is required" });
  try {
    const results = await searchTMDB(query, type === "show" ? "tv" : type);
    res
      .status(200)
      .json({ message: "Search was successful.", data: [results] });
  } catch (error) {
    console.error(error);
    res.send(404);
  }
}

export { search };
