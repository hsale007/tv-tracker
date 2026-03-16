import express from "express";
import * as discoveryController from "../controllers/discoveryController.js";
import { getMediaItem } from "../services/tmdbService.js";
const router = express.Router();

router.get("/", discoveryController.getLists);
router.get("/:type/:list", discoveryController.getList);

export default router;
