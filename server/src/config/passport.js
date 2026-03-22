import passport from "passport";
import "dotenv/config";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { prisma } from "../lib/prisma.js";
import geneateDisplayName from "../utils/generateDisplayName.js";
import { generateToken } from "../utils/generateToken.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ["profile", "email"],
    },
    async function verify(accessToken, refreshToken, profile, done) {
      const { provider, id: providerId, displayName } = profile;
      const providerEmail = profile.emails[0].value;
      try {
        const findUser = await prisma.userOauthAccounts.findUnique({
          where: {
            provider_providerUserId: {
              provider: provider,
              providerUserId: providerId,
            },
          },
          include: {
            user: true,
          },
        });
        if (findUser) {
          const { id, username, email } = findUser.user;
          return done(null, { id, username, email });
        }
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
                    lists: {
                      create: [
                        {
                          type: "watchlist",
                          slug: "watchlist",
                          title: "Watchlist",
                        },
                        {
                          type: "favorites",
                          slug: "favorites",
                          title: "Favorites",
                        },
                      ],
                    },
                  },
                },
              },
              include: {
                user: true,
              },
            });
            const { id, username, email } = newUser.user;
            return done(null, { id, username, email });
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
        return done(error);
      }
    },
  ),
);
