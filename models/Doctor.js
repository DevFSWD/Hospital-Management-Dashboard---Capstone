// Doctor.js
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  uniqueId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  contact: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String },
});

module.exports = mongoose.model("Doctor", doctorSchema);