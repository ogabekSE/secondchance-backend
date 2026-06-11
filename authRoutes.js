const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ObjectId, connectToDatabase } = require("./db");
const { authenticateToken } = require("./middleware/auth");

const router = express.Router();

function createToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      name: user.name,
    },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "7d" },
  );
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    const db = await connectToDatabase();
    const users = db.collection("users");
    const existingUser = await users.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await users.insertOne({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const createdUser = await users.findOne(
      { _id: result.insertedId },
      { projection: { password: 0 } },
    );

    return res.status(201).json({
      message: "User registered successfully.",
      user: createdUser,
      token: createToken(createdUser),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to register user.", error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const db = await connectToDatabase();
    const user = await db
      .collection("users")
      .findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return res.status(200).json({
      message: "Login successful.",
      user: safeUser,
      token: createToken(user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to login user.", error: error.message });
  }
});

router.put("/users/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};
    const allowedFields = ["name", "email", "avatar", "bio"];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.email) {
      updates.email = updates.email.toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
      return res
        .status(400)
        .json({ message: "No valid fields provided for update." });
    }

    const db = await connectToDatabase();
    const result = await db.collection("users").findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...updates,
          updatedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        projection: { password: 0 },
      },
    );

    if (!result) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      message: "User information updated successfully.",
      user: result,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Unable to update user.", error: error.message });
  }
});

module.exports = router;
