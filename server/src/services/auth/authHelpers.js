import jwt from "jsonwebtoken";
import { authCookieOptions } from "./authSelectors.js";

export const generateToken = (userId, remember = false) => {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: remember ? "14d" : "1d",
  });
};

export const setAuthCookie = (token, res, remember = false) => {
  res.cookie("token", token, {
    ...authCookieOptions,
    ...(remember && { maxAge: 1000 * 60 * 60 * 24 * 14 }),
  });
};
