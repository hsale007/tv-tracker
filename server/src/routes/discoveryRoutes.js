import express from "express";
import * as discoveryController from "../controllers/discoveryController.js";
import { getMediaItem } from "../services/tmdbService.js";
const router = express.Router();

router.get("/", discoveryController.getLists);
router.get("/:type/:list", discoveryController.getList);

// TODO: DELETE DUMMY ROUTES
router.get("/tmdb/:type/:id", discoveryController.getMediaItem);

export default router;
