import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { generateToken } from "../utils/generateToken.js";
import "../strategies/google.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";

async function register(req, res) {
  const { username, email, password } = req.body;

  try {
    const userExists = await prisma.user.findFirst({
      where: {
        OR: [
          {
            username: username,
          },
          {
            email: email,
          },
        ],
      },
    });
    if (userExists) {
      const errors = [];
      if (userExists.email === email)
        errors.push({
          field: "email",
          message: "Email has already been taken",
        });
      if (userExists.username === username)
        errors.push({
          field: "username",
          message: "Username has already been taken",
        });
      return res.status(409).json({
        message: "Unable to register account",
        errors,
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPw = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        username: username,
        email: email,
        password: hashedPw,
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
        userSettings: {
          create: defaultUserSettings,
        },
      },
      include: {
        lists: true,
        userSettings: true,
      },
    });

    if (!user)
      return res
        .status(400)
        .json({ message: "Something went wrong while registering user" });

    const token = generateToken(user.id, res);
    res.status(201).json({
      message: "User created successfully",
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
        },
        settings: user.userSettings,
        lists: user.lists,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function login(req, res) {
  const { email, password, remember } = req.body;
  try {
    const findUser = await prisma.user.findUnique({
      where: { email: email },
      include: {
        userSettings: true,
      },
    });
    if (!findUser || !findUser.password)
      return res.status(401).json({
        message: "Validation failed",
        errors: [{ message: "Invalid credentials provided" }],
      });

    const matched = await bcrypt.compare(password, findUser.password);
    if (!matched)
      return res.status(401).json({
        message: "Validation failed",
        errors: [{ message: "Invalid credentials provided" }],
      });

    const token = generateToken(findUser.id, res, remember);
    res.status(200).json({
      message: "User logged in",
      data: {
        user: {
          id: findUser.id,
          email: findUser.email,
          username: findUser.username,
        },
        settings: findUser.userSettings,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function logout(req, res) {
  res.cookie("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
  });

  res.status(200).json({ message: "Logged out succesfully" });
}

async function whoami(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  try {
    const findUser = await prisma.user.findUnique({
      where: { id },
      include: {
        userSettings: true,
      },
    });
    if (!findUser) return res.status(401).json({ message: "Unauthorized" });
    const {
      id: settingsId,
      userId,
      createdAt,
      updatedAt,
      ...settings
    } = findUser.userSettings;
    return res.status(200).json({
      message: "User is logged in",
      data: {
        user: {
          id: findUser.id,
          email: findUser.email,
          username: findUser.username,
        },
        settings,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function deleteUser(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;

  try {
    const findUser = await prisma.user.findUnique({ where: { id: id } });
    if (!findUser) res.status(401).json({ message: "Unauthorized" });
    await prisma.user.delete({ where: { id: id } });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

function oauthLogin(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  generateToken(id, res);
  res.redirect(`${process.env.CLIENT_URL}/login/success`);
}

export { register, login, logout, whoami, deleteUser, oauthLogin };
