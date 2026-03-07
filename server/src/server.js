import express from "express";
import "dotenv/config";

// ROUTERS
import authRouter from "./routes/authRoutes.js";

const app = express();

const PORT = process.env.PORT || 3001;

app.use("/api/auth", authRouter);
app.get("/api", (req, res) => res.send("App Running"));

app.listen(PORT, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server running on port ${PORT}`);
});
