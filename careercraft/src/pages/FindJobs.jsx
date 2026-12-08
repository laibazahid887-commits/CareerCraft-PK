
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

  const [page, setPage] = useState(1);
  const [remoteCursor, setRemoteCursor] = useState(null);
  const [remoteCursorHistory, setRemoteCursorHistory] = useState([]);

  const [pagination, setPagination] = useState(null);
  const [remotePagination, setRemotePagination] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getJobs({
        page,
        source,
        search,
        remoteCursor,
      });

      setJobs(Array.isArray(response?.jobs) ? response.jobs : []);
      setPagination(response?.pagination || null);
      setRemotePagination(
        response?.paginationBySource?.remote || null
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, source, search, remoteCursor]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  function resetPagination() {
    setPage(1);
    setRemoteCursor(null);
    setRemoteCursorHistory([]);
  }

  function handleSearchChange(event) {
    setSearch(event.target.value);
    resetPagination();
  }

  function handleSourceChange(newSource) {
    setSource(newSource);
    resetPagination();
  }

  function handleNextPage() {
    const hasPakistanNext =
      pagination && page < pagination.lastPage;

    const nextRemoteCursor = remotePagination?.nextCursor;

    if (source === "pakistan") {
      if (hasPakistanNext) {
        setPage((current) => current + 1);
      }
      return;
    }

    if (source === "remote") {
      if (nextRemoteCursor) {
        setRemoteCursorHistory((history) => [
          ...history,
          remoteCursor,
        ]);

        setRemoteCursor(nextRemoteCursor);
        setPage((current) => current + 1);
      }
      return;
    }

    if (source === "all") {
      if (hasPakistanNext || nextRemoteCursor) {
        if (nextRemoteCursor) {
          setRemoteCursorHistory((history) => [
            ...history,
            remoteCursor,
          ]);

          setRemoteCursor(nextRemoteCursor);
        }

        setPage((current) => current + 1);
      }
    }
  }

  function handlePreviousPage() {
    if (page <= 1) return;

    if (source === "remote" || source === "all") {
      if (remoteCursorHistory.length > 0) {
        const previousCursor =
          remoteCursorHistory[remoteCursorHistory.length - 1];

        setRemoteCursor(previousCursor);

        setRemoteCursorHistory((history) =>
          history.slice(0, -1)
        );
      }
    }

    setPage((current) => current - 1);
  }

  function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const canGoNext =
    source === "pakistan"
      ? Boolean(pagination && page < pagination.lastPage)
      : source === "remote"
        ? Boolean(remotePagination?.nextCursor)
        : Boolean(
            (pagination && page < pagination.lastPage) ||
            remotePagination?.nextCursor
          );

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
              onChange={handleSearchChange}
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
              onClick={() => handleSourceChange("all")}
            >
              All Jobs
            </button>

            <button
              type="button"
              className={source === "pakistan" ? "active" : ""}
              onClick={() => handleSourceChange("pakistan")}
            >
              Pakistan
            </button>

            <button
              type="button"
              className={source === "remote" ? "active" : ""}
              onClick={() => handleSourceChange("remote")}
            >
              Remote Jobs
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
              <p>
                Try another search term or select a different filter.
              </p>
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
                    <span>
                      📍 {job.location || "Location not specified"}
                    </span>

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

          {!loading && !error && (
            <div className="find-jobs-pagination">
              <button
                type="button"
                onClick={handlePreviousPage}
                disabled={page <= 1}
              >
                ← Previous
              </button>

              <span>
                Page {page}
                {source === "pakistan" && pagination
                  ? ` of ${pagination.lastPage}`
                  : ""}
                {source === "remote" && remotePagination?.total
                  ? ` · ${remotePagination.total.toLocaleString()} remote jobs`
                  : ""}
              </span>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={!canGoNext}
              >
                Next →
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default FindJobs;
