const mongoose = require("mongoose");

const bloodGroupSchema = new mongoose.Schema({
  group: { type: String, required: true, unique: true },
  available: { type: Number, required: true, default: 0 },
});

module.exports = mongoose.model("BloodGroup", bloodGroupSchema);