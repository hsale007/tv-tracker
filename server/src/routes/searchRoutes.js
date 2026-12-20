import express from "express";
import * as searchController from "../controllers/discovery/searchController.js";
const router = express.Router();

router.get("/", searchController.search);

export default router;
