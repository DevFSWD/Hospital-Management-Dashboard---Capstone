const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  uniqueId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  age: Number,
  gender: String,
  contact: String,
  email: { type: String, required: true },
  healthConcern: String,
  password: { type: String },
});

module.exports = mongoose.model("Patient", patientSchema);