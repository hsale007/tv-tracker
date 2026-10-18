import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export default async function authMiddleware(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    console.log(payload);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true },
    });
    req.user = user;
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
}
