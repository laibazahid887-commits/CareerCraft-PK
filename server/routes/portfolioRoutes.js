
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { generatePortfolioContent } = require("../controllers/portfolioController");

// All portfolio routes require authentication
router.use(protect);

// Generate portfolio content using AI
router.post("/generate", generatePortfolioContent);

module.exports = router;
