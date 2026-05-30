const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const profileRoutes = require("./routes/profiles");
const { initDB } = require("./db");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.json({
    message: "GitHub Profile Analyzer API is running!",
    endpoints: {
      analyze: "POST /api/analyze/:username",
      getAllProfiles: "GET /api/profiles",
      getOneProfile: "GET /api/profiles/:username",
      deleteProfile: "DELETE /api/profiles/:username",
    },
  });
});

// Profile routes
app.use("/api", profileRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 3000;

// Initialize DB then start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
