import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

// ROUTERS
import authRouter from "./routes/authRoutes.js";
import listRouter from "./routes/listRoutes.js";
import discoveryRouter from "./routes/discoveryRoutes.js";
import searchRouter from "./routes/searchRoutes.js";
import userSettingRouter from "./routes/userSettingsRoutes.js";
import historyRouter from "./routes/historyRoutes.js";
import { AppError } from "./utils/AppError.js";
import { appLimiter } from "./middleware/rateLimiters.js";

const app = express();
const PORT = process.env.PORT || 3000;
const clientDist = fileURLToPath(
  new URL("../../client/dist/", import.meta.url),
);

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) app.set("trust proxy", 1);

app.use(express.json());
app.use(cookieParser());
morgan.token("url", (req) => req.originalUrl.split("?")[0]);
app.use(morgan(isProduction ? "tiny" : "dev"));
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use("/api", appLimiter);

app.use("/api/auth", authRouter);
app.use("/api/lists", listRouter);
app.use("/api/history", historyRouter);
app.use("/api/discovery", discoveryRouter);
app.use("/api/search", searchRouter);
app.use("/api/user/settings", userSettingRouter);

app.use("/api", (_, res) => {
  res.status(404).json({ message: "Route Not Found" });
});

if (isProduction) {
  app.use(express.static(clientDist));

  app.get("/{*splat}", (req, res, next) => {
    if (!req.accepts("html") || req.path.startsWith("/assets")) return next();

    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((_, res) => {
  res.status(404).json({ message: "Route Not Found" });
});

app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  } else if (!(err instanceof AppError) || err.status >= 500) {
    console.error({
      name: err.name,
      method: req.method,
      route: req.route?.path,
      status: err instanceof AppError ? err.status : 500,
    });
  }

  if (err instanceof AppError)
    return res
      .status(err.status)
      .json({ message: err.message, code: err.code });

  return res.status(500).json({ message: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
