import {
  getLists as getListsFromTMDB,
  getList as getListFromTMBD,
  getMediaItem as getMediaItemFromTMDB,
  getMediaItemCast as getMediaItemCastFromTMDB,
  getCollection as getCollectionFromTMDB,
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
  console.log("in route getList");
  const { type, list, time } = req.params;
  const key =
    list +
    "_" +
    (type === "movie" || type === "film"
      ? "movies"
      : type === "show" || type === "tv"
        ? "shows"
        : type) +
    (time ? `_${time}` : "");
  console.log(key);
  const page =
    req.query.page && !isNaN(req.query.page) ? parseInt(req.query.page) : 1;
  try {
    const list = await getListFromTMBD(key, page);
    if (!list) throw new Error();
    return res
      .status(200)
      .json({ message: "Successfully retrived list", data: list });
  } catch (error) {
    if (error.status)
      return res
        .status(error.status)
        .json({ message: error.message || "Internal Server Error" });
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getMediaItem(req, res) {
  const { id, type } = req.params;
  console.log({ id, type });
  if (!type || !id || isNaN(id)) {
    return res.status(400).json({ message: "Invalid Data Sent" });
  }

  console.log("in here");

  try {
    const mediaItemDetails = await getMediaItemFromTMDB(id, type);
    const mediaItemCast = await getMediaItemCastFromTMDB(id, type);
    if (!mediaItemDetails)
      return res
        .status(400)
        .json({ message: "Could not get media item details" });

    return res.json({
      message: "Successfully retrived media item details",
      data: { ...mediaItemDetails, cast: mediaItemCast },
    });
  } catch (error) {
    console.error(error);
    if (error.status)
      return res
        .status(error.status)
        .json({ message: error.message || "Internal Server Error" });
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getCollectionList(req, res) {
  console.log("in getCollection");
  const { id } = req.params;
  if (!id || isNaN(id))
    return res.status(400).json({ message: "Invalid Data Sent" });

  try {
    const collectionList = await getCollectionFromTMDB(id);
    if (!collectionList)
      return res.status(400).json({ message: "Could not get collection list" });

    return res.json({
      message: "Successfully retrived media item details",
      data: collectionList,
    });
  } catch (error) {
    // console.error(error);
    if (error.status)
      return res
        .status(error.status)
        .json({ message: error.message || "Internal Server Error" });
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getLists, getList, getMediaItem, getCollectionList };
