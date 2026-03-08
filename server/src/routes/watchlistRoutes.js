import express from "express";
const router = express.Router();

router.get("/", (req, res) => res.send("Accessing watchlist"));

export default router;
