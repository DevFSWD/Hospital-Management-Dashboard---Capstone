const express = require("express");
const Patient = require("../models/Patient");
const authMiddleware = require("../middleware/authMiddleware");
const sendEmail = require("../email");

const router = express.Router();

router.post("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const {
      uniqueId,
      name,
      age,
      gender,
      contact,
      email,
      healthConcern,
      healthconcern
    } = req.body;

    const finalHealth = healthConcern ?? healthconcern ?? undefined;

    const exists = await Patient.findOne({ uniqueId });
    if (exists) return res.status(400).json({ msg: "ID already exists" });

    const patient = new Patient({
      uniqueId,
      name,
      age,
      gender,
      contact,
      email,
      healthConcern: finalHealth
    });
    await patient.save();

    const loginUrl = "http://localhost:5173/login";
    const registerUrl = "http://localhost:5173/register";

    await sendEmail(
      email,
      "Stay Long Hospital - Patient Registration",
      `Hello ${name},

You have been registered in Stay Long Hospital System.

Role: Patient
Unique ID: ${uniqueId}

You can now log in, view details, appointments and chat with doctor.

👉 Register first: ${registerUrl}
👉 Then Login here: ${loginUrl}

Regards,
Stay Long Hospital Team`
    );

    res.json({ msg: "Patient added successfully & email sent!", patient });
  } catch (err) {
    res.status(500).json({ msg: "Error adding patient" });
  }
});

router.get("/", authMiddleware(["admin", "doctor"]), async (req, res) => {
  try {
    const patients = await Patient.find().select("-password");
    res.json(patients);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching patients" });
  }
});

router.put("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.healthConcern == null && body.healthconcern != null) {
      body.healthConcern = body.healthconcern;
    }

    delete body._id;

    const updated = await Patient.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!updated) return res.status(404).json({ msg: "Patient not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ msg: "Error updating patient" });
  }
});

router.delete("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ msg: "Patient not found" });
    res.json({ msg: "Patient deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error deleting patient" });
  }
});

module.exports = router;