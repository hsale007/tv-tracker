import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { generateToken } from "./authHelpers.js";
import { userSelect, userSettingsSelect } from "./authSelectors.js";
import { defaultLists } from "../../constants/defaultLists.js";
import { defaultUserSettings } from "../../constants/defaultSettings.js";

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

// TODO: FINISH THIS
export async function findOrCreateOAuthUser({ profile }) {
  // console.log(profile);
}
