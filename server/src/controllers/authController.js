import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { generateToken } from "../utils/generateToken.js";
import "../strategies/google.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";
import { defaultLists } from "../constants/defaultLists.js";

async function register(req, res) {
  const { username, email, password } = req.body;
  // // // console.log("IN register user");

  // // // console.log(username, email, password);
  try {
    // check whether the email or username is already registered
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
      return res.status(409).json({
        message: "Unable to register account",
        errors,
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPw = await bcrypt.hash(password, salt);

    //create the user with default lists and settings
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
        id: true,
        email: true,
        username: true,
        lists: true,
        userSettings: true,
      },
    });

    // // // console.log(user);

    generateToken(user.id, res);
    res.status(201).json({
      message: "User created successfully",
      data: user,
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

    generateToken(findUser.id, res, remember);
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
