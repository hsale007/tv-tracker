import express from "express";
import * as authController from "../controllers/authController.js";
const router = express.Router();

router.get("/", (req, res) => res.send("Need to authenticate user"));
router.post("/register", (req, res) => authController.register);

export default router;
