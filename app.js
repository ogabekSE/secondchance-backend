const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./authRoutes");
const itemsRoutes = require("./secondChanceItemsRoutes");
const searchRoutes = require("./searchRoutes");
const { connectToDatabase } = require("./db");

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "secondchance-api" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use("/api/secondchance/auth", authRoutes);
app.use("/api/secondchance/items", itemsRoutes);
app.use("/api/secondchance/search", searchRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

async function start(port = process.env.PORT || 5000) {
  await connectToDatabase();
  return app.listen(port, () => {
    console.log(`SecondChance server listening on port ${port}`);
  });
}

module.exports = {
  app,
  start,
};
