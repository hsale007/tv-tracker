import { searchSchema } from "../../schemas/lists/searchSchema.js";
import { search as searchTMDB } from "../../services/tmdbService.js";
import { validateRequest } from "../../utils/validateSchema.js";

async function search(req, res) {
  const { query, type, page } = validateRequest(searchSchema, req.query, {
    message: "Invalid search query",
    code: "BAD_SEARCH",
  });

  const results = await searchTMDB(query, page, type);
  return res
    .status(200)
    .json({ message: "Search was successful.", data: { results } });
}

export { search };
