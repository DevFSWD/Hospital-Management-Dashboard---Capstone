const express = require("express");
const cors = require("cors");
const db = require("./db");

const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const messageRoutes = require("./routes/messageRoutes");
const bloodRoutes = require("./routes/bloodRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();
app.use(express.json());
app.use(cors());

db();

app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/bloodbank", bloodRoutes);
app.use("/api/feedback", feedbackRoutes);

app.get("/", (req, res) => res.send("Hospital Patient Care Dashboard Backend Running"));

let PORT = 1997;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));