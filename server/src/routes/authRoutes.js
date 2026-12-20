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
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

const router = express.Router();
const PgSession = connectPgSimple(session);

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

router.use(
  "/google",
  session({
    store: new PgSession({
      conString: process.env.DATABASE_URL,
      tableName: "oauth_sessions",
      createTableIfMissing: false,
    }),
    name: "oauth-session",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 10,
    },
  }),
);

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
      if (err)
        return res.redirect(
          `${process.env.CLIENT_URL}/login?error=server_error`,
        );
      if (!user)
        return res.redirect(
          `${process.env.CLIENT_URL}/login?error=${info?.errorCode || "google_denied"}`,
        );
      req.user = user;
      next();
    })(req, res, next);
  },
  authController.oauthLogin,
);

export default router;
