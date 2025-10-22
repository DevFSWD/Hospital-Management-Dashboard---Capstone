const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: String,
    time: String,
    attender: String,
    status: { type: String, enum: ["Scheduled", "Finished", "Completed"], default: "Scheduled" },
    doctorNotes: { type: String, default: "" },
    progressEvaluation: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);