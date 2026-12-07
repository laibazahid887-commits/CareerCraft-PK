
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { getJobs } = require("../controllers/jobSearchController");

// Only logged-in users can access job listings
router.use(protect);

// GET /api/jobs
router.get("/", getJobs);

module.exports = router;
