import express from "express";
import * as authController from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  userLoginSchema,
  userRegistrationSchema,
} from "../schemas/userSchema.js";
import { validateRequest } from "../middleware/validateRequests.js";
const router = express.Router();

router.post(
  "/register",
  validateRequest(userRegistrationSchema),
  authController.register,
);
router.post("/login", validateRequest(userLoginSchema), authController.login);
router.post("/logout", authController.logout);
router.post("/whoami", authMiddleware, authController.whoami);
// router.post("/delete", authMiddleware, authController.deleteUser);

// DELETE LATER
router.post(
  "/testSchema",
  validateRequest(userRegistrationSchema),
  (req, res) => res.send(req.body),
);

export default router;
