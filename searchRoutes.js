const express = require("express");
const natural = require("natural");
const { connectToDatabase } = require("./db");

const router = express.Router();

function categoryMatches(itemCategory, requestedCategory) {
  if (!requestedCategory) {
    return true;
  }

  return (
    String(itemCategory || "")
      .trim()
      .toLowerCase() ===
    String(requestedCategory || "")
      .trim()
      .toLowerCase()
  );
}

function scoreItem(item, query) {
  if (!query) {
    return 1;
  }

  const searchableText = [
    item.title,
    item.description,
    item.category,
    item.location,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const queryTokens = new natural.WordTokenizer().tokenize(
    String(query).toLowerCase(),
  );
  if (queryTokens.length === 0) {
    return 1;
  }

  const matches = queryTokens.filter((token) =>
    searchableText.includes(token),
  ).length;
  return matches / queryTokens.length;
}

router.get("/", async (req, res) => {
  try {
    const { category = "", q = "", query = "" } = req.query;
    const searchTerm = q || query;

    const db = await connectToDatabase();
    const items = await db.collection("items").find({}).toArray();

    const filteredItems = items
      .filter((item) => categoryMatches(item.category, category))
      .map((item) => ({
        item,
        relevance: scoreItem(item, searchTerm),
      }))
      .filter(({ relevance }) => relevance > 0 || !searchTerm)
      .sort((left, right) => right.relevance - left.relevance)
      .map(({ item }) => item);

    return res.status(200).json({
      category: category || null,
      query: searchTerm || null,
      count: filteredItems.length,
      items: filteredItems,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to search items.", error: error.message });
  }
});

router.get("/category/:category", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const items = await db.collection("items").find({}).toArray();
    const category = req.params.category;

    const filteredItems = items.filter((item) =>
      categoryMatches(item.category, category),
    );

    return res.status(200).json({
      category,
      count: filteredItems.length,
      items: filteredItems,
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        message: "Unable to filter items by category.",
        error: error.message,
      });
  }
});

module.exports = router;
