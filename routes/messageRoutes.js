const express = require("express");
const Message = require("../models/Message");
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

const router = express.Router();

async function findUser(id) {
  const user =
    (await User.findById(id)) ||
    (await Doctor.findById(id)) ||
    (await Patient.findById(id));

  if (!user) return null;

  return {
    _id: user._id,
    name: user.name || user.username,
    role: user.role || (user.specialization ? "doctor" : "patient"),
    uniqueId: user.uniqueId || "",
  };
}

router.post("/", authMiddleware(["doctor", "patient"]), async (req, res) => {
  try {
    const message = new Message({
      sender: req.user.id,
      receiver: req.body.receiver,
      text: req.body.text,
    });
    await message.save();

    const sender = await findUser(message.sender);
    const receiver = await findUser(message.receiver);

    res.json({
      ...message._doc,
      sender,
      receiver,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:userId", authMiddleware(["doctor", "patient"]), async (req, res) => {
  try {
    let msgs = await Message.find({
      $or: [
        { sender: req.user.id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user.id },
      ],
    }).sort({ timestamp: 1 });

    msgs = await Promise.all(
      msgs.map(async (m) => {
        const sender = await findUser(m.sender);
        const receiver = await findUser(m.receiver);
        return { ...m._doc, sender, receiver };
      })
    );

    res.json(msgs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    let msgs = await Message.find().sort({ timestamp: -1 });

    msgs = await Promise.all(
      msgs.map(async (m) => {
        const sender = await findUser(m.sender);
        const receiver = await findUser(m.receiver);
        return { ...m._doc, sender, receiver };
      })
    );

    res.json(msgs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/grouped/list", authMiddleware(["admin"]), async (req, res) => {
  try {
    const msgs = await Message.find().sort({ timestamp: 1 });

    const groups = {};

    for (const m of msgs) {
      const sender = await findUser(m.sender);
      const receiver = await findUser(m.receiver);

      if (!sender || !receiver) continue;

      const doctor = sender.role === "doctor" ? sender : receiver;
      const patient = sender.role === "patient" ? sender : receiver;
      if (!doctor || !patient) continue;

      const key = `${doctor._id}_${patient._id}`;
      if (!groups[key]) {
        groups[key] = {
          doctor,
          patient,
          messages: [],
        };
      }

      groups[key].messages.push({
        ...m._doc,
        sender,
        receiver,
      });
    }

    res.json(Object.values(groups));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;