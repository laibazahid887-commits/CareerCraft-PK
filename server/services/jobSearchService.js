
const SKILLZDUNYA_API = "https://skillzdunya.com/api/v1/jobs";
const HIMALAYAS_API = "https://himalayas.app/jobs/api";

const DEFAULT_LIMIT = 20;

function formatDate(timestamp) {
  if (!timestamp) return null;

  const date = new Date(Number(timestamp) * 1000);

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString();
}

function normalizeSkillzDunyaJob(job) {
  return {
    source: "SkillzDunya",
    sourceJobId: String(job.id),
    title: job.title || "Untitled Job",
    company: job.organization?.title || "Unknown Company",
    description: job.description || "",
    summary: job.excerpt || "",
    location: (job.cities || [])
      .map((city) => city.title)
      .filter(Boolean)
      .join(", "),
    employmentType: null,
    salary: job.salary_range || null,
    experience: job.experience_required || null,
    education: job.education_required || null,
    jobUrl: job.url || null,
    applyUrl: job.apply_url || null,
    image: job.image || null,
    postedAt: job.published_at || null,
    deadline: job.deadline || null,
    isRemote: false,
  };
}

function normalizeHimalayasJob(job) {
  return {
    source: "Himalayas",
    sourceJobId: job.guid || null,
    title: job.title || "Untitled Job",
    company: job.companyName || "Unknown Company",
    description: job.description || "",
    summary: job.excerpt || "",
    location: job.locationRestrictions?.length
      ? job.locationRestrictions.join(", ")
      : "Worldwide",
    employmentType: job.employmentType || null,
    salary:
      job.minSalary || job.maxSalary
        ? `${job.currency || ""} ${job.minSalary ?? "?"} - ${job.maxSalary ?? "?"} (${job.salaryPeriod || "annual"})`
        : null,
    experience: job.seniority?.join(", ") || null,
    education: null,
    jobUrl: job.guid || null,
    applyUrl: job.applicationLink || null,
    image: job.companyLogo || null,
    postedAt: formatDate(job.pubDate),
    deadline: formatDate(job.expiryDate),
    isRemote: true,
  };
}

async function fetchFromSkillzDunya(page = 1, limit = DEFAULT_LIMIT) {
  try {
    const url = `${SKILLZDUNYA_API}?per_page=${limit}&page=${page}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();

    const jobs = (data.data || [])
      .filter((job) => !job.is_expired)
      .map(normalizeSkillzDunyaJob);

    return {
      source: "SkillzDunya",
      jobs,
      pagination: {
        currentPage: data.meta?.current_page || page,
        lastPage: data.meta?.last_page || 1,
        total: data.meta?.total || jobs.length,
      },
    };
  } catch (error) {
    console.error("SkillzDunya error:", error.message);

    return {
      source: "SkillzDunya",
      jobs: [],
      pagination: null,
      error: error.message,
    };
  }
}

async function fetchFromHimalayas(cursor = null) {
  try {
    const url = new URL(HIMALAYAS_API);
    url.searchParams.set("limit", DEFAULT_LIMIT);

    if (cursor) {
      url.searchParams.set("cursor", cursor);
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();

    const jobs = (data.jobs || [])
      .filter((job) => {
        return !job.expiryDate ||
          Number(job.expiryDate) * 1000 > Date.now();
      })
      .map(normalizeHimalayasJob);

    return {
      source: "Himalayas",
      jobs,
      pagination: {
        nextCursor: data.nextCursor || null,
        total: data.totalCount || 0,
      },
    };
  } catch (error) {
    console.error("Himalayas error:", error.message);

    return {
      source: "Himalayas",
      jobs: [],
      pagination: null,
      error: error.message,
    };
  }
}

async function getAllJobs({
  pakistanPage = 1,
  remoteCursor = null,
} = {}) {
  const results = await Promise.all([
    fetchFromSkillzDunya(pakistanPage),
    fetchFromHimalayas(remoteCursor),
  ]);

  return {
    jobs: results.flatMap((result) => result.jobs),

    sources: results.map((result) => ({
      source: result.source,
      count: result.jobs.length,
      error: result.error || null,
    })),

    pakistanPagination: results[0].pagination,
    remotePagination: results[1].pagination,
  };
}

module.exports = {
  fetchFromSkillzDunya,
  fetchFromHimalayas,
  getAllJobs,
};
