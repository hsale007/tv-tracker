import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export default function authMiddleware(req, res, next) {
  const token = req.cookies?.token;
  //   console.log(token);

  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.sub };
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
}
