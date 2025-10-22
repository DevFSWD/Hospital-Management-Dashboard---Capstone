const express = require("express");
const Doctor = require("../models/Doctor");
const authMiddleware = require("../middleware/authMiddleware");
const sendEmail = require("../email");

const router = express.Router();

router.post("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const { uniqueId, name, specialization, contact, email } = req.body;

    const exists = await Doctor.findOne({ uniqueId });
    if (exists) return res.status(400).json({ msg: "ID already exists" });

    const doctor = new Doctor({ uniqueId, name, specialization, contact, email });
    await doctor.save();

    const loginUrl = "http://localhost:5173/login";
    const registerUrl = "http://localhost:5173/register";

    await sendEmail(
      email,
      "Stay Long Hospital - Doctor Registration",
      `Hello Dr. ${name},

You have been registered in Stay Long Hospital System.

Role: Doctor
Unique ID: ${uniqueId}

You can now log in, view patient details, appointments and chat with your patient.

👉 Register first: ${registerUrl}
👉 Then Login here: ${loginUrl}

Regards,
Stay Long Hospital Team`
    );

    res.json({ msg: "Doctor added successfully & email sent!", doctor });
  } catch (err) {
    res.status(500).json({ msg: "Error adding doctor" });
  }
});

router.get("/", authMiddleware(["admin", "patient"]), async (req, res) => {
  try {
    const doctors = await Doctor.find();
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching doctors" });
  }
});

router.put("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const updated = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ msg: "Doctor not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ msg: "Error updating doctor" });
  }
});

router.delete("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const deleted = await Doctor.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ msg: "Doctor not found" });
    res.json({ msg: "Doctor deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error deleting doctor" });
  }
});

module.exports = router;