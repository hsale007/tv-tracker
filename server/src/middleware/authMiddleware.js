import jwt from "jsonwebtoken";

export default function authMiddleware(req, res, next) {
  const token = req.cookies?.token;
  if (!token)
    return res.status(401).json({ message: "Unauthorized fhberuhvbfrehb" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.sub };
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
}
