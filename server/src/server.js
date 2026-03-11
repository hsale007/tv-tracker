import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { prisma } from "./lib/prisma.js";
import "dotenv/config";

// ROUTERS
import authRouter from "./routes/authRoutes.js";
import listRouter from "./routes/listRoutes.js";
import discoveryRouter from "./routes/discoveryRoutes.js";
import searchRouter from "./routes/searchRoutes.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use("/api/auth", authRouter);
app.use("/api/lists", listRouter);
app.use("/api/discovery", discoveryRouter);
app.use("/api/search", searchRouter);

app.get("/api", (req, res) => res.status(200).json({ message: "App running" }));
app.get("/api/media_items", async (req, res) => {
  try {
    const items = await prisma.mediaItems.findMany();
    res.status(200).json({ data: [items] });
  } catch (error) {
    console.error(error);
    res.send(404);
  }
});

app.listen(PORT, (err) => {
  if (err) console.error(err);
  console.log(`Server running on port ${PORT}`);
});
