
import { useCallback, useEffect, useState } from "react";
import { getJobs } from "../services/jobSearchService";
import "./FindJobs.css";

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load jobs. Please try again."
  );
}

function FindJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getJobs({ source, search });

      setJobs(Array.isArray(response?.jobs) ? response.jobs : []);
      setPagination(response?.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [source, search]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="find-jobs-page">
      <div className="find-jobs-container">

        <header className="find-jobs-header">
          <div>
            <p className="find-jobs-eyebrow">CAREERCRAFT PK</p>
            <h1>Find Your Next Opportunity</h1>
            <p>
              Explore job opportunities across Pakistan and discover
              remote positions from around the world.
            </p>
          </div>
        </header>

        <section className="find-jobs-search-section">
          <div className="find-jobs-search-box">
            <span aria-hidden="true">⌕</span>

            <input
              type="search"
              placeholder="Search job title, company or location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button
              type="button"
              onClick={loadJobs}
              disabled={loading}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          <div className="find-jobs-filters">
            <button
              type="button"
              className={source === "all" ? "active" : ""}
              onClick={() => setSource("all")}
            >
              All Jobs
            </button>

            <button
              type="button"
              className={source === "pakistan" ? "active" : ""}
              onClick={() => setSource("pakistan")}
            >
              Pakistan
            </button>

            <button
              type="button"
              className={source === "remote" ? "active" : ""}
              onClick={() => setSource("remote")}
            >
              Remote Worldwide
            </button>
          </div>
        </section>

        <section className="find-jobs-results">
          <div className="find-jobs-results-heading">
            <div>
              <h2>Available Opportunities</h2>
              <p>
                {loading
                  ? "Fetching the latest job listings..."
                  : `${jobs.length} jobs found`}
              </p>
            </div>
          </div>

          {error && (
            <div className="find-jobs-alert" role="alert">
              {error}
              <button type="button" onClick={loadJobs}>
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="find-jobs-message">
              Loading job opportunities...
            </div>
          ) : !error && jobs.length === 0 ? (
            <div className="find-jobs-message">
              <h3>No jobs found</h3>
              <p>Try another search term or select a different filter.</p>
            </div>
          ) : (
            <div className="find-jobs-grid">
              {jobs.map((job) => (
                <article
                  className="find-job-card"
                  key={`${job.source}-${job.sourceJobId}`}
                >
                  <div className="find-job-card-top">
                    <div className="find-job-company-mark">
                      {job.company?.charAt(0).toUpperCase() || "J"}
                    </div>

                    <span className="find-job-source">
                      {job.source}
                    </span>
                  </div>

                  <h3>{job.title}</h3>

                  <p className="find-job-company">
                    {job.company}
                  </p>

                  <div className="find-job-details">
                    <span>📍 {job.location || "Location not specified"}</span>

                    {job.employmentType && (
                      <span>💼 {job.employmentType}</span>
                    )}

                    {job.salary && (
                      <span>💰 {job.salary}</span>
                    )}

                    {job.experience && (
                      <span>Experience: {job.experience}</span>
                    )}
                  </div>

                  <div className="find-job-card-footer">
                    <span>
                      Posted: {formatDate(job.postedAt)}
                    </span>

                    {job.jobUrl ? (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Details ↗
                      </a>
                    ) : (
                      <span>Details unavailable</span>
                    )}
                  </div>

                  {job.applyUrl ? (
                    <a
                      className="find-job-apply-button"
                      href={job.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Apply on Employer Website ↗
                    </a>
                  ) : (
                    <button
                      className="find-job-apply-button disabled"
                      type="button"
                      disabled
                    >
                      Application Link Unavailable
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}

          {!loading && pagination && source !== "remote" && (
            <p className="find-jobs-pagination-info">
              Pakistan jobs: Page {pagination.currentPage} of{" "}
              {pagination.lastPage}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default FindJobs;
