const express = require("express");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const authMiddleware = require("../middleware/authMiddleware");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const sendEmail = require("../email");

const router = express.Router();

router.post("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const { patientId, doctorId, date, time, attender, progressNotes } = req.body;
    const appt = new Appointment({ patientId, doctorId, date, time, attender, progressNotes });
    await appt.save();

    const patient = await Patient.findById(patientId);
    const doctor = await Doctor.findById(doctorId);

    if (patient && doctor) {
      const subject = "Stay Long Hospital - Appointment Scheduled";

      await sendEmail(
        patient.email,
        subject,
        `Hello ${patient.name},

Your appointment has been scheduled.

Doctor: Dr. ${doctor.name} (${doctor.specialization})
Date: ${date}
Time: ${time}

Please use your credentials to log in:
Login: http://localhost:5173/login
Register (if not registered yet): http://localhost:5173/register

Regards,
Stay Long Hospital Team`
      );

      await sendEmail(
        doctor.email,
        subject,
        `Hello Dr. ${doctor.name},

You have a new appointment scheduled.

Patient: ${patient.name} (ID: ${patient.uniqueId})
Date: ${date}
Time: ${time}

Login here to view appointment: http://localhost:5173/login

Regards,
Stay Long Hospital Team`
      );
    }

    res.json({ msg: "Appointment booked successfully and emails sent!", appt });
  } catch (err) {
    console.error("Error booking appointment:", err);
    res.status(500).json({ msg: "Error booking appointment" });
  }
});

router.get("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const appts = await Appointment.find().populate("patientId doctorId");
    res.json(appts);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching appointments" });
  }
});

router.put("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const { patientId, doctorId, date, time, attender, progressEvaluation } = req.body; // ✅ include progressEvaluation
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { patientId, doctorId, date, time, attender, progressEvaluation }, // ✅ save evaluation
      { new: true }
    );
    if (!updated) return res.status(404).json({ msg: "Appointment not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ msg: "Error updating appointment" });
  }
});

router.delete("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ msg: "Appointment not found" });
    res.json({ msg: "Appointment deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error deleting appointment" });
  }
});

router.get("/chat/users", authMiddleware(["doctor", "patient"]), async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === "doctor") {
      filter = { doctorId: new mongoose.Types.ObjectId(req.user.id) };
    } else if (req.user.role === "patient") {
      filter = { patientId: new mongoose.Types.ObjectId(req.user.id) };
    }

    const appts = await Appointment.find(filter).populate("patientId doctorId");

    let users = [];
    if (req.user.role === "doctor") {
      users = appts.map((a) => a.patientId).filter(Boolean);
    } else {
      users = appts.map((a) => a.doctorId).filter(Boolean);
    }

    const unique = {};
    users.forEach((u) => {
      if (u && u._id) unique[u._id] = u;
    });

    res.json(Object.values(unique));
  } catch (err) {
    console.error("Error fetching chat users:", err);
    res.status(500).json({ msg: "Error fetching chat users" });
  }
});

router.get("/my", authMiddleware(["doctor", "patient"]), async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "patient") {
      filter = { patientId: new mongoose.Types.ObjectId(req.user.id) };
    } else if (req.user.role === "doctor") {
      filter = { doctorId: new mongoose.Types.ObjectId(req.user.id) };
    }

    console.log("DEBUG Filter used:", filter);
    const appts = await Appointment.find(filter).populate("patientId doctorId");

    console.log("DEBUG Appointments found:", appts.length);
    res.json(appts);
  } catch (err) {
    console.error("Fetch my appointments error:", err);
    res.status(500).json({ msg: "Error fetching appointments" });
  }
});

router.put("/:id/complete", authMiddleware(["admin"]), async (req, res) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: "Completed" },
      { new: true }
    );
    if (!updated) return res.status(404).json({ msg: "Appointment not found" });
    res.json({ msg: "Appointment marked as Completed", updated });
  } catch (err) {
    res.status(500).json({ msg: "Error updating status" });
  }
});

router.put("/:id/finish", authMiddleware(["doctor"]), async (req, res) => {
  try {
    const { doctorNotes } = req.body;
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { doctorNotes, status: "Finished" },
      { new: true }
    );
    if (!updated) return res.status(404).json({ msg: "Appointment not found" });
    res.json({ msg: "Appointment marked as Finished with notes", updated });
  } catch (err) {
    res.status(500).json({ msg: "Error finishing appointment" });
  }
});

module.exports = router;