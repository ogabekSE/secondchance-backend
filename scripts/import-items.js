const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");
require("dotenv").config();

async function importItems() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const dbName = process.env.MONGODB_DB || "secondchance";
  const client = new MongoClient(uri);
  const filePath = path.join(__dirname, "..", "data", "seed-items.json");
  const items = JSON.parse(fs.readFileSync(filePath, "utf8"));

  await client.connect();
  const db = client.db(dbName);
  const result = await db.collection("items").insertMany(
    items.map((item) => ({
      ...item,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "available",
    })),
  );

  console.log(
    `inserted_items: imported ${result.insertedCount} documents into MongoDB`,
  );
  await client.close();
}

importItems().catch((error) => {
  console.error("inserted_items import failed:", error);
  process.exit(1);
});
