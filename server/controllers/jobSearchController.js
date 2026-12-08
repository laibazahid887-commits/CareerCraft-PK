
const { getAllJobs } = require("../services/jobSearchService");

const getJobs = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const remoteCursor = req.query.remoteCursor || null;
    const source = (req.query.source || "all").toLowerCase();
    const search = (req.query.search || "").trim().toLowerCase();

    const result = await getAllJobs({
      pakistanPage: page,
      remoteCursor,
    });

    let jobs = result.jobs;

    // Filter jobs by source
    if (source === "pakistan") {
      jobs = jobs.filter((job) => job.source === "SkillzDunya");
    } else if (source === "remote") {
      jobs = jobs.filter((job) => job.source === "Himalayas");
    } else if (source !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid source filter. Use all, pakistan, or remote.",
      });
    }

    // Search within the currently fetched jobs
    if (search) {
      jobs = jobs.filter((job) => {
        const searchableText = [
          job.title,
          job.company,
          job.location,
          job.description,
          job.summary,
          job.experience,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(search);
      });
    }

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
      sources: result.sources,

      pagination: source === "remote"
        ? null
        : result.pakistanPagination,

      paginationBySource: {
        pakistan: result.pakistanPagination,
        remote: result.remotePagination,
      },
    });
  } catch (error) {
    console.error("Get jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch jobs right now.",
    });
  }
};

module.exports = {
  getJobs,
};
