import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { prisma } from "../lib/prisma.js";
import geneateDisplayName from "../utils/generateDisplayName.js";
import {
  userSelect,
  userSettingsSelect,
} from "../services/auth/authSelectors.js";
import { defaultLists } from "../constants/defaultLists.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async function verify(_accessToken, _refreshToken, profile, done) {
      const { provider, id: providerId, displayName } = profile;
      // console.dir(profile, { depth: null });
      // return done(null, false, { message: "testing" });
      const providerEmail = profile.emails[0].value;
      try {
        const findUser = await prisma.userOauthAccounts.findUnique({
          where: {
            provider_providerUserId: {
              provider: provider,
              providerUserId: providerId,
            },
          },
          select: { userId },
        });

        if (findUser) return done(null, { id: findUser.userId });

        const MAX_RETIRES = 5;
        let retry = 0;
        let genDisplayName = displayName;
        while (retry < MAX_RETIRES) {
          try {
            const newUser = await prisma.userOauthAccounts.create({
              data: {
                provider: provider,
                providerUserId: providerId,
                user: {
                  create: {
                    username: genDisplayName,
                    email: providerEmail,
                    lists: { create: defaultLists },
                    userSettings: { create: defaultUserSettings },
                  },
                },
              },
              select: { userId },
            });

            return done(null, { id: newUser.userId });
          } catch (error) {
            if (error.code === "P2002") {
              retry++;
              genDisplayName = geneateDisplayName(displayName);
            } else throw error;
          }
        }

        throw new Error(
          "You could not generate unique display name for some reason",
        );
      } catch (error) {
        // console.error(error);
        return done(null, false, { message: "server_error" });
      }
    },
  ),
);
