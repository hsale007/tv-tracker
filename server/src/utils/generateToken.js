import jwt from "jsonwebtoken";

export const generateToken = (userId, res, remember = false) => {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: remember ? "14d" : "1d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    ...(remember && { maxAge: 1000 * 60 * 60 * 24 * 14 }),
  });

  return token;
};
