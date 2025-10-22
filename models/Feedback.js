const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);