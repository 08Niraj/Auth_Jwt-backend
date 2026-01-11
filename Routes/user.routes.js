import express from "express";
import User from "../Models/user.model.js";
import { randomBytes, createHmac } from "crypto";
import jwt from "jsonwebtoken";
import { ensureAuthenticated ,authMiddleware} from "../Middleware/auth.middleware.js";

const router = express.Router();

router.patch("/", authMiddleware, ensureAuthenticated, async (req, res) => {
  const { name } = req.body;

  await User.findByIdAndUpdate(req.user.id, { name });

  return res.json({ status: "success" });
});

router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = createHmac("sha256", salt)
      .update(password)
      .digest("hex");

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      salt,
    });

    return res.status(201).json({
      status: "success",
      data: { id: user._id },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ error: "User does not exist" });
    }

    const salt = existingUser.salt;
    const hashedPassword = existingUser.password;

    const newHash = createHmac("sha256", salt)
      .update(password) //USERS INPUT / NOT FROM THE DB
      .digest("hex");

    if (hashedPassword !== newHash) {
      return res.status(400).json({ error: "Invalid password" });
    }

    const payload = {
      id: existingUser._id,
      name: existingUser.name,
      email: existingUser.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    return res.status(200).json({ status: "success", token });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
