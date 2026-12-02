
const { generatePortfolio } = require("../services/aiInterviewService");

// Generate AI portfolio content
const generatePortfolioContent = async (req, res) => {
  try {
    const { cvData } = req.body || {};

    // Validate CV data
    if (
      !cvData ||
      typeof cvData !== "object" ||
      Array.isArray(cvData)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid CV data is required.",
      });
    }

    // Generate portfolio using Gemini
    const portfolio = await generatePortfolio(cvData);

    return res.status(200).json({
      success: true,
      message: "Portfolio content generated successfully.",
      data: portfolio,
    });
  } catch (error) {
    console.error("Portfolio generation failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate portfolio content. Please try again.",
    });
  }
};

module.exports = {
  generatePortfolioContent,
};
