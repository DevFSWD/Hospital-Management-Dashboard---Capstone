const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

const router = express.Router();

router.post("/register-admin", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existing = await User.findOne({ email, role: "admin" });
    if (existing) {
      return res.status(400).json({ msg: "Admin already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashed, role: "admin" });
    await user.save();

    res.json({ msg: "Admin registered successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error registering admin" });
  }
});

router.post("/login-admin", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, role: "admin" });
    if (!user) return res.status(400).json({ msg: "Admin not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role: "admin" }, "MYSECRETKEY", {
      expiresIn: "1d",
    });

    res.json({ token, role: "admin", username: user.username });
  } catch (err) {
    res.status(500).json({ msg: "Error logging in admin" });
  }
});

router.post("/register", async (req, res) => {
  const { uniqueId, password, role } = req.body;

  try {
    if (!["patient", "doctor"].includes(role)) {
      return res.status(400).json({ msg: "Invalid role" });
    }

    let profile =
      role === "patient"
        ? await Patient.findOne({ uniqueId })
        : await Doctor.findOne({ uniqueId });

    if (!profile) return res.status(400).json({ msg: "ID not found" });
    if (profile.password) {
      return res.status(400).json({ msg: "Account already registered!" });
    }

    const hashed = await bcrypt.hash(password, 10);
    profile.password = hashed;
    await profile.save();

    res.json({ msg: `${role} registered successfully` });
  } catch (err) {
    res.status(500).json({ msg: "Error registering user" });
  }
});

router.post("/login", async (req, res) => {
  const { uniqueId, password, role } = req.body;

  try {
    if (!["patient", "doctor"].includes(role)) {
      return res.status(400).json({ msg: "Invalid role" });
    }

    let profile =
      role === "patient"
        ? await Patient.findOne({ uniqueId })
        : await Doctor.findOne({ uniqueId });

    if (!profile) return res.status(400).json({ msg: "Invalid ID" });

    const match = await bcrypt.compare(password, profile.password || "");
    if (!match) return res.status(400).json({ msg: "Invalid password" });

    const token = jwt.sign(
      { id: profile._id, role, uniqueId },
      "MYSECRETKEY",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role,
      uniqueId,
      profile,
    });
  } catch (err) {
    res.status(500).json({ msg: "Error logging in" });
  }
});

module.exports = router;