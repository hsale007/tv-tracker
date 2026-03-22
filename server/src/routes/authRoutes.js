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
    scope: ["profile", "email"],
  }),
);
router.get(
  "/google/redirect",
  (req, res, next) => {
    passport.authenticate("google", { session: false }, (err, user, info) => {
      if (user) {
        req.user = user;
        next();
      }
      if (err || !user)
        res.redirect(
          `${process.env.CLIENT_URL}/login?error=${info.message || "google_denied"}`,
        );
    })(req, res, next);
  },
  authController.oauthLogin,
);

export default router;
