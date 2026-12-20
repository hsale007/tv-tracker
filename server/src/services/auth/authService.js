import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { generateToken } from "./authHelpers.js";
import { userSelect, userSettingsSelect } from "./authSelectors.js";
import { defaultLists } from "../../constants/defaultLists.js";
import { defaultUserSettings } from "../../constants/defaultSettings.js";
import generateDisplayName from "../../utils/generateDisplayName.js";
import { AppError } from "../../utils/AppError.js";

export async function login({ email, password, remember }) {
  const findUser = await prisma.user.findUnique({
    where: { email: email },
    select: {
      ...userSelect,
      password: true,
      userSettings: { select: userSettingsSelect },
    },
  });

  if (!findUser || !findUser.password)
    return {
      error: {
        code: 401,
        message: "Invalid credentials provided",
        errors: [{ message: "Invalid credentials provided" }],
      },
    };

  const matched = await bcrypt.compare(password, findUser.password);
  if (!matched)
    return {
      error: {
        code: 401,
        message: "Invalid credentials provided",
        errors: [{ message: "Invalid credentials provided" }],
      },
    };

  const token = generateToken(findUser.id, remember);
  const { password: hashedPassword, ...user } = findUser;

  return { user, token };
}

export async function registerUser({ username, email, password }) {
  const userExists = await prisma.user.findMany({
    where: {
      OR: [{ username }, { email }],
    },
    select: {
      username: true,
      email: true,
    },
  });

  if (userExists.length > 0) {
    const errors = [];
    if (userExists.some((user) => user.email === email))
      errors.push({
        field: "email",
        message: "Email has already been taken",
      });
    if (userExists.some((user) => user.username === username))
      errors.push({
        field: "username",
        message: "Username has already been taken",
      });
    const error = { code: 409, message: "Unable to register account", errors };
    return { error };
  }

  const hashedPw = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPw,
      lists: {
        create: defaultLists,
      },
      userSettings: {
        create: defaultUserSettings,
      },
    },
    select: {
      ...userSelect,
      userSettings: { select: userSettingsSelect },
    },
  });

  const token = generateToken(user.id);
  return { user, token };
}

export async function findOrCreateOAuthUser({
  provider,
  providerId,
  displayName,
  email,
}) {
  const findUser = await prisma.userOauthAccounts.findUnique({
    where: {
      provider_providerUserId: {
        provider: provider,
        providerUserId: providerId,
      },
    },
    select: { userId: true },
  });

  if (findUser) return findUser;

  const MAX_ATTEMPTS = 5;
  let retry = 0;
  let username = displayName;

  while (retry < MAX_ATTEMPTS) {
    try {
      const newUser = await prisma.userOauthAccounts.create({
        data: {
          provider: provider,
          providerUserId: providerId,
          user: {
            create: {
              username,
              email,
              lists: { create: defaultLists },
              userSettings: { create: defaultUserSettings },
            },
          },
        },
        select: { userId: true },
      });
      return newUser;
    } catch (error) {
      if (error.code === "P2002") {
        const errorFields =
          error.meta?.driverAdapterError?.cause?.constraint?.fields ?? [];
        if (errorFields.includes("email"))
          throw new AppError(
            "An account already exists with this email.",
            409,
            "email_already_exists",
          );
        else if (errorFields.includes("username")) {
          retry++;
          username = generateDisplayName(displayName);
        } else throw error;
      } else throw error;
    }
  }

  throw new Error("Unable to generate a unique username");
}
