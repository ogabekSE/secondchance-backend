const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const databaseName = process.env.MONGODB_DB || "secondchance";
const client = new MongoClient(uri);

let database;

async function connectToDatabase() {
  if (!database) {
    await client.connect();
    database = client.db(databaseName);
  }

  return database;
}

function getDatabase() {
  if (!database) {
    throw new Error(
      "Database has not been connected yet. Call connectToDatabase() first.",
    );
  }

  return database;
}

module.exports = {
  client,
  connectToDatabase,
  getDatabase,
  ObjectId,
};
