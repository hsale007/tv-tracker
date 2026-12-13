import {
  discoveryListSchema,
  collectionSchema,
  discoverPaginationSchema,
  mediaItemSchema,
} from "../../schemas/discoverySchema.js";
import {
  getLists as getListsFromTMDB,
  getList as getListFromTMBD,
  getMediaItem as getMediaItemFromTMDB,
  getMediaItemCast as getMediaItemCastFromTMDB,
  getCollection as getCollectionFromTMDB,
} from "../../services/tmdbService.js";
import { validateRequest } from "../../utils/validateSchema.js";

async function getLists(req, res) {
  const lists = await getListsFromTMDB();
  return res
    .status(200)
    .json({ message: "Successfully retrived list", data: { lists } });
}

async function getList(req, res) {
  const { listMediaType, listSlug, time } = validateRequest(
    discoveryListSchema,
    req.params,
    { message: "Invalid list data", code: "INVALID_LIST_DATA" },
  );

  const key =
    listSlug +
    "_" +
    (listMediaType === "movie"
      ? "movies"
      : listMediaType === "show"
        ? "shows"
        : listMediaType) +
    (time ? `_${time}` : "");

  const { page } = validateRequest(discoverPaginationSchema, req.query, {
    message: "Invalid page number",
    code: "INVALID_PAGE_NUMBER",
  });
  const list = await getListFromTMBD(key, page);
  return res
    .status(200)
    .json({ message: "Successfully retrived list", data: { list } });
}

async function getCollectionList(req, res) {
  const { collectionId } = validateRequest(collectionSchema, req.params);
  const collectionItems = await getCollectionFromTMDB(collectionId);
  return res.json({
    message: "Successfully retrived media item details",
    data: { collectionItems },
  });
}

async function getMediaItem(req, res) {
  const { mediaType, tmdbId } = validateRequest(mediaItemSchema, req.params, {
    message: "Invalid media item info",
    code: "INVALID_MEDIA_INFO",
  });
  const mediaItemDetails = await getMediaItemFromTMDB(tmdbId, mediaType);
  const mediaItemCast = await getMediaItemCastFromTMDB(tmdbId, mediaType);

  return res.json({
    message: "Successfully retrived media item details",
    data: { item: { ...mediaItemDetails, cast: mediaItemCast } },
  });
}

export { getLists, getList, getMediaItem, getCollectionList };
