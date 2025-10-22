const mongoose = require('mongoose');

async function db() {
  try {
    await mongoose.connect(
      "mongodb+srv://devarajmanjulam1997_db_user:DevatMP2025@hospital-dashboard-serv.5lk7qq4.mongodb.net/?retryWrites=true&w=majority&appName=Hospital-Dashboard-Server",
      {
        ssl: true,
        tlsAllowInvalidCertificates: false,
      }
    );
    console.log("✅ Database connection established");
  } catch (err) {
    console.error("❌ Failed to connect to Database", err);
  }
}

module.exports = db;