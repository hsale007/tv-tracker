import express from "express";
import * as userSettingController from "../controllers/userSettingController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequests.js";
import { userSettingsSchema } from "../schemas/userSettings.js";
const router = express.Router();

router.get("/", authMiddleware, userSettingController.getSettings);
router.patch(
  "/",
  authMiddleware,
  validateRequest(userSettingsSchema),
  userSettingController.updateSettings,
);

export default router;
