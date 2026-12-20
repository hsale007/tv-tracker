import express from "express";
import * as discoveryController from "../controllers/discovery/discoveryController.js";
const router = express.Router();

router.get("/", discoveryController.getLists);
router.get(
  "/tmdb/collection/:collectionId",
  discoveryController.getCollectionList,
);
router.get("/tmdb/:mediaType/:tmdbId", discoveryController.getMediaItem);
router.get("/:listMediaType/:listSlug{/:time}", discoveryController.getList);

export default router;
