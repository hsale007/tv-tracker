import express from "express";
import * as discoveryController from "../controllers/discoveryController.js";
const router = express.Router();

router.get("/", (req, res) => res.send("Discovery"));

export default router;
