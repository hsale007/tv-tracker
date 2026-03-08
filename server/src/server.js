import express from "express";
import cookieParser from "cookie-parser";
import "dotenv/config";

// ROUTERS
import authRouter from "./routes/authRoutes.js";
import watchlistRouter from "./routes/watchlistRoutes.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/watchlist", watchlistRouter);
app.get("/api", (req, res) => res.send("App Running"));

if (!process.env.JWT_SECRET) throw new Error("Need a jwt secret");

app.listen(PORT, (err) => {
  if (err) console.error(err);
  console.log(`Server running on port ${PORT}`);
});
