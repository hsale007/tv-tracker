import { search as searchTMDB } from "../services/tmdbService.js";

async function search(req, res) {
  const { query, type } = req.query;
  console.log(query, type);
  const page =
    req.query.page && !isNaN(req.query.page) ? parseInt(req.query.page) : 1;
  if (!query) return res.status(422).json({ message: "Query is required" });
  try {
    const results = await searchTMDB(
      query,
      page,
      type === "show" ? "tv" : type === "media" ? "multi" : type,
    );
    res.status(200).json({ message: "Search was successful.", data: results });
  } catch (error) {
    res
      .status(error.status || 500)
      .json({ message: error.message || "Internal Server Error" });
  }
}

export { search };
