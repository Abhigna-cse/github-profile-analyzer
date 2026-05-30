const express = require("express");
const router = express.Router();
const {
  analyzeProfile,
  getAllProfiles,
  getOneProfile,
  deleteProfile,
} = require("../controllers/profileController");

// Analyze and store a GitHub profile
router.post("/analyze/:username", analyzeProfile);

// Get all stored profiles (supports ?language=JavaScript&page=1&limit=10)
router.get("/profiles", getAllProfiles);

// Get a single stored profile by username
router.get("/profiles/:username", getOneProfile);

// Delete a profile
router.delete("/profiles/:username", deleteProfile);

module.exports = router;
