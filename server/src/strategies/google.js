import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { findOrCreateOAuthUser } from "../services/auth/authService.js";
import { AppError } from "../utils/AppError.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      state: true,
    },
    async function verify(_accessToken, _refreshToken, profile, done) {
      try {
        const { provider, id: providerId, displayName } = profile;
        const providerEmail = profile.emails?.[0];

        if (!providerEmail?.value || providerEmail.verified !== true)
          return done(null, false, { errorCode: "verified_email_required" });

        const user = await findOrCreateOAuthUser({
          provider,
          providerId,
          email: providerEmail.value,
          displayName,
        });

        return done(null, { id: user.userId });
      } catch (error) {
        if (error instanceof AppError && error.code)
          return done(null, false, { errorCode: error.code });
        return done(error);
      }
    },
  ),
);
