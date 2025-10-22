const express = require("express");
const BloodGroup = require("../models/BloodGroup");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const groups = await BloodGroup.find();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching blood groups" });
  }
});

router.post("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const { group, available } = req.body;
    let blood = await BloodGroup.findOne({ group });

    if (blood) {
      blood.available = available;
      await blood.save();
    } else {
      blood = new BloodGroup({ group, available });
      await blood.save();
    }

    res.json({ msg: "Blood availability updated", blood });
  } catch (err) {
    res.status(500).json({ msg: "Error saving blood availability" });
  }

router.delete("/:id", authMiddleware(["admin"]), async (req, res) => {
  try {
    const deleted = await BloodGroup.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ msg: "Blood group not found" });
    }
    res.json({ msg: "Blood group deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error deleting blood group" });
  }
});
});

module.exports = router;