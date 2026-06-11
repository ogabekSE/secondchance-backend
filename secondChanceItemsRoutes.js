const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { ObjectId, connectToDatabase } = require("./db");

const router = express.Router();
const uploadsDirectory = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDirectory),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage });

function normalizeItemPayload(body, file) {
  return {
    title: body.title || body.name || "",
    description: body.description || "",
    category: body.category || "general",
    condition: body.condition || "used",
    price: body.price ? Number(body.price) : 0,
    location: body.location || "",
    contact: body.contact || "",
    image: file
      ? {
          filename: file.filename,
          originalname: file.originalname,
          mimetype: file.mimetype,
          path: `/uploads/${file.filename}`,
        }
      : null,
    updatedAt: new Date(),
  };
}

router.get("/", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const items = await db
      .collection("items")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return res.status(200).json({ items });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to fetch items.", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const item = await db
      .collection("items")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!item) {
      return res.status(404).json({ message: "Item not found." });
    }

    return res.status(200).json({ item });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to fetch item.", error: error.message });
  }
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const db = await connectToDatabase();
    const payload = normalizeItemPayload(req.body, req.file);

    if (!payload.title || !payload.description) {
      return res
        .status(400)
        .json({ message: "Title and description are required." });
    }

    const document = {
      ...payload,
      createdAt: new Date(),
      status: "available",
    };

    const result = await db.collection("items").insertOne(document);

    return res.status(201).json({
      message: "Item created successfully.",
      item: {
        _id: result.insertedId,
        ...document,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to create item.", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const result = await db
      .collection("items")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Item not found." });
    }

    return res.status(200).json({ message: "Item deleted successfully." });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to delete item.", error: error.message });
  }
});

module.exports = router;
