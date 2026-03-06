import express from "express";
import "dotenv/config";
const app = express();

const PORT = process.env.PORT || 3001;

app.get("/api", (req, res) => res.send("App Running"));

app.listen(PORT, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server running on port ${PORT}`);
});
