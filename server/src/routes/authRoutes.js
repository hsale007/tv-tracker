import express from "express";
import * as authController from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  userLoginSchema,
  userRegistrationSchema,
} from "../schemas/userSchema.js";
import { validateRequest } from "../middleware/validateRequests.js";
import "../strategies/google.js";
import passport from "passport";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiters.js";

const router = express.Router();

router.get("/whoami", authMiddleware, authController.whoami);

router.post(
  "/register",
  registerLimiter,
  validateRequest(userRegistrationSchema),
  authController.register,
);
router.post(
  "/login",
  loginLimiter,
  validateRequest(userLoginSchema),
  authController.login,
);
router.post("/logout", authController.logout);

// router.post("/delete", authMiddleware, authController.deleteUser);

// Google Auth
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

router.get(
  "/google/redirect",
  (req, res, next) => {
    passport.authenticate("google", { session: false }, (err, user, info) => {
      if (err || !user)
        return res.redirect(
          `${process.env.CLIENT_URL}/login?error=${info?.message || "google_denied"}`,
        );
      req.user = user;
      next();
    })(req, res, next);
  },
  authController.oauthLogin,
);

export default router;
