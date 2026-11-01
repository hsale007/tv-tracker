import express from "express";
import * as discoveryController from "../controllers/discoveryController.js";
const router = express.Router();

router.get("/", discoveryController.getLists);
router.get("/tmdb/:type/:id", discoveryController.getMediaItem);
router.get("/:type/:list{/:time}", discoveryController.getList);
router.get("/tmdb/collection/:id", discoveryController.getCollectionList);

export default router;
