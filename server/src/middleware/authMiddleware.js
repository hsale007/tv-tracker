import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export default async function authMiddleware(req, res, next) {
  const token = req.cookies?.token;
  console.log(token);
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id2: payload.sub },
      select: { id: true },
    });
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    req.user = user;
  } catch (error) {
    console.error(error);
    next(error);
  }

  next();
}
