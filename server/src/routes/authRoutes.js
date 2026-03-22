import express from "express";
import * as authController from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  userLoginSchema,
  userRegistrationSchema,
} from "../schemas/userSchema.js";
import { validateRequest } from "../middleware/validateRequests.js";
import "../config/passport.js";
import passport from "passport";
const router = express.Router();

router.post(
  "/register",
  validateRequest(userRegistrationSchema),
  authController.register,
);
router.post("/login", validateRequest(userLoginSchema), authController.login);
router.post("/logout", authController.logout);
router.get("/whoami", authMiddleware, authController.whoami);
// router.post("/delete", authMiddleware, authController.deleteUser);

// Google Auth
router.get(
  "/google",
  passport.authenticate("google", {
    failureRedirect: `${process.env.CLIENT_URL}/login/error=google_denied`,
  }),
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login/error=google_error`,
  }),
  authController.oauthLogin,
);

export default router;
