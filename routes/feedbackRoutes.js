const express = require("express");
const Feedback = require("../models/Feedback");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware(["patient"]), async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, comments } = req.body;
    const feedback = new Feedback({
      patientId: req.user.id,
      doctorId,
      appointmentId,
      rating,
      comments,
    });
    await feedback.save();
    res.json({ msg: "Feedback submitted successfully!", feedback });
  } catch (err) {
    res.status(500).json({ msg: "Error submitting feedback" });
  }
});

router.get("/doctor/:doctorId", authMiddleware(["doctor", "admin"]), async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ doctorId: req.params.doctorId })
      .populate("patientId", "name uniqueId")
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching feedback" });
  }
});

router.get("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate("patientId doctorId", "name uniqueId specialization")
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching feedback" });
  }
});

module.exports = router;