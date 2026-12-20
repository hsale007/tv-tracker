import { prisma } from "../lib/prisma.js";
import "../strategies/google.js";
import {
  authCookieOptions,
  userSelect,
  userSettingsSelect,
} from "../services/auth/authSelectors.js";
import * as authService from "../services/auth/authService.js";
import { generateToken, setAuthCookie } from "../services/auth/authHelpers.js";

async function register(req, res) {
  const { username, email, password } = req.body;
  const { user, token, error } = await authService.registerUser({
    username,
    email,
    password,
  });
  if (error) return res.status(error.code).json(error);

  setAuthCookie(token, res);

  return res.status(201).json({
    message: "User created successfully",
    data: { user },
  });
}

async function login(req, res) {
  const { email, password, remember } = req.body;
  const { user, token, error } = await authService.login({
    email,
    password,
    remember,
  });
  if (error) return res.status(error.code).json(error);
  setAuthCookie(token, res, remember);
  return res.status(200).json({
    message: "Successfully logged in",
    data: { user },
  });
}

async function logout(req, res) {
  res.cookie("token", "", {
    ...authCookieOptions,
    maxAge: 0,
  });

  return res.status(200).json({ message: "Logged out succesfully" });
}

async function whoami(req, res) {
  const { id } = req.user;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...userSelect,
      userSettings: { select: userSettingsSelect },
    },
  });

  if (!user) return res.status(401).json({ message: "Unauthorized" });

  return res.status(200).json({
    message: "User is logged in",
    data: { user },
  });
}

async function deleteUser(req, res) {
  const { id } = req.user;
  const { count } = await prisma.user.delete({ where: { id: id } });
  if (count === 0)
    return res.status(404).json({ message: "Could not find user" });
  return res
    .status(200)
    .json({ message: "User deleted successfully", data: { userId: id } });
}

function oauthLogin(req, res) {
  const { id } = req.user;
  const token = generateToken(id);
  setAuthCookie(token, res);
  return res.redirect(`${process.env.CLIENT_URL}/login/success`);
}

export { register, login, logout, whoami, deleteUser, oauthLogin };
