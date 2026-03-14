import {
  getLists as getListsFromTMDB,
  getList as getListFromTMBD,
} from "../services/tmdbService.js";

async function getLists(req, res) {
  try {
    const lists = await getListsFromTMDB();
    if (!lists) throw new Error();
    return res
      .status(200)
      .json({ message: "Successfully retrived list", data: lists });
  } catch (error) {
    console.error(error);
    if (error.status === 401)
      return res.status(401).json({ message: "TMDB API Access Not Allowed" });
    else if (error.status === 404)
      return res
        .status(404)
        .json({ message: "Can't find anything by that query" });
    else if (error.status === 502)
      return res.status(502).json({ message: "Bad Gateway" });
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getList(req, res) {
  const { type, list } = req.params;
  const key =
    list +
    "_" +
    (type === "movie" || type === "film"
      ? "movies"
      : type === "show" || type === "tv"
        ? "shows"
        : type);

  console.log(key);
  try {
    const list = await getListFromTMBD(key);
    if (!list) throw new Error();
    return res
      .status(200)
      .json({ message: "Successfully retrived list", data: list });
  } catch (error) {
    console.error(error);
    if (error.status === 401)
      return res.status(401).json({ message: "TMDB API Access Not Allowed" });
    else if (error.status === 404)
      return res
        .status(404)
        .json({ message: "Can't find anything by that query" });
    else if (error.status === 502)
      return res.status(502).json({ message: "Bad Gateway" });
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getLists, getList };
