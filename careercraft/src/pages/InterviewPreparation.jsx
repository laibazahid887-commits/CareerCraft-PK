
import { useEffect, useState } from "react";
import {
  getInterviewProgress,
  getInterviewSessions,
  getInterviewQuestions,
  getInterviewSessionById,
  createInterviewSession,
  saveInterviewAnswer,
  completeInterviewSession,
  deleteInterviewSession,
} from "../services/interviewService";
import "./InterviewPreparation.css";

const DEFAULT_SETUP = {
  job_role: "React Developer",
  interview_type: "Technical",
  difficulty: "Beginner",
  total_questions: 1,
};

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function InterviewPreparation() {
  const [progress, setProgress] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completionMessage, setCompletionMessage] = useState("");
  const [successNotice, setSuccessNotice] = useState("");
  const [finalReport, setFinalReport] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [showSetup, setShowSetup] = useState(false);
  const [setupData, setSetupData] = useState(DEFAULT_SETUP);
  const [creating, setCreating] = useState(false);

  const [createdSession, setCreatedSession] = useState(null);
  const [isPracticing, setIsPracticing] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [answerResult, setAnswerResult] = useState(null);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [finishingInterview, setFinishingInterview] = useState(false);

  const [reviewSession, setReviewSession] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const questions = createdSession?.questions || [];
  const currentQuestion = questions[currentQuestionIndex];

  // Load dashboard data.
  async function refreshDashboard() {
    try {
      const [progressResponse, sessionsResponse] = await Promise.all([
        getInterviewProgress(),
        getInterviewSessions(),
      ]);

      setProgress(progressResponse.data || null);
      setSessions(sessionsResponse.data || []);
    } catch (err) {
      console.error("Refresh interview dashboard error:", err);
      setError(
        getErrorMessage(err, "Unable to refresh your interview dashboard.")
      );
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [progressResponse, sessionsResponse] = await Promise.all([
          getInterviewProgress(),
          getInterviewSessions(),
        ]);

        if (!isMounted) return;

        setProgress(progressResponse.data || null);
        setSessions(sessionsResponse.data || []);
      } catch (err) {
        console.error("Interview dashboard error:", err);

        if (isMounted) {
          setError(
            getErrorMessage(
              err,
              "Unable to load interview preparation data."
            )
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);


  function handleSetupChange(event) {
    const { name, value } = event.target;

    setSetupData((previous) => ({
      ...previous,
      [name]: name === "total_questions" ? Number(value) : value,
    }));

    setError("");
  }

  function openInterviewSetup() {
    setSetupData(DEFAULT_SETUP);
    setShowSetup(true);
    setCompletionMessage("");
    setSuccessNotice("");
    setFinalReport(null);
    setError("");
    setReviewSession(null);
  }

  function closeInterviewSetup() {
    if (creating) return;
    setShowSetup(false);
    setError("");
  }

  // Start a new interview session.
  async function handleStartInterview(event) {
    event.preventDefault();

    if (!setupData.job_role || !setupData.interview_type || !setupData.difficulty) {
      setError("Please select a job role, interview type, and difficulty.");
      return;
    }

    if (setupData.total_questions < 1 || setupData.total_questions > 5) {
      setError("Please select between 1 and 5 questions.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setCompletionMessage("");

      const response = await createInterviewSession(setupData);
      const newSession = response.data;

      if (
        !newSession?.session?.id ||
        !Array.isArray(newSession.questions) ||
        newSession.questions.length === 0
      ) {
        throw new Error("The server did not return a valid interview session.");
      }

      setCreatedSession(newSession);
      setCurrentQuestionIndex(0);
      setAnswerText("");
      setAnswerResult(null);
      setFinalReport(null);
      setShowSetup(false);
      setIsPracticing(true);

      await refreshDashboard();
    } catch (err) {
      console.error("Create interview error:", err);

      setError(
        getErrorMessage(err, "Unable to create interview session.")
      );
    } finally {
      setCreating(false);
    }
  }

  // Submit the answer for the current question.
  async function handleSubmitAnswer(event) {
    event.preventDefault();

    if (!answerText.trim()) {
      setError("Please write your answer before submitting.");
      return;
    }

    if (!currentQuestion || !createdSession?.session?.id) {
      setError("Interview session or question could not be found.");
      return;
    }

    try {
      setSavingAnswer(true);
      setError("");

      const response = await saveInterviewAnswer(
        createdSession.session.id,
        {
          question_id: currentQuestion.id,
          user_answer: answerText.trim(),
        }
      );

      setAnswerResult(response.data);
    } catch (err) {
      console.error("Save interview answer error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to save your answer. Please try again."
        )
      );
    } finally {
      setSavingAnswer(false);
    }
  }

  function handleNextQuestion() {
    if (currentQuestionIndex >= questions.length - 1) return;

    setCurrentQuestionIndex((previous) => previous + 1);
    setAnswerText("");
    setAnswerResult(null);
    setError("");
  }

  // Finish the current interview.
  async function handleFinishInterview() {
    if (!createdSession?.session?.id) {
      setError("Interview session could not be found.");
      return;
    }

    const answeredCount =
      Number(createdSession.session.completed_questions) || 0;

    const totalCount = questions.length;

    if (
      answeredCount < totalCount &&
      !window.confirm(
        "You have not answered all questions. Do you want to finish this interview now?"
      )
    ) {
      return;
    }

    try {
      setFinishingInterview(true);
      setError("");

      const response = await completeInterviewSession(createdSession.session.id);
      const report = response?.data?.report || null;

      setIsPracticing(false);
      setCreatedSession(null);
      setAnswerText("");
      setAnswerResult(null);
      setCurrentQuestionIndex(0);

      if (report) {
        setFinalReport(report);
      } else {
        setCompletionMessage(
          "Your interview session has been completed successfully."
        );
      }

      await refreshDashboard();
    } catch (err) {
      console.error("Complete interview error:", err);

      setError(
        getErrorMessage(err, "Unable to complete your interview session.")
      );
    } finally {
      setFinishingInterview(false);
    }
  }

  // Open a previous session and load its saved answers.
  async function handleReviewSession(sessionId) {
    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewSession(null);

      const response = await getInterviewSessionById(sessionId);

      if (!response.data?.session) {
        throw new Error("Session details were not returned by the server.");
      }

      setReviewSession(response.data);
    } catch (err) {
      console.error("Review interview session error:", err);

      setReviewError(
        getErrorMessage(err, "Unable to load this interview session.")
      );
    } finally {
      setReviewLoading(false);
    }
  }

  function closeSessionReview() {
    setReviewSession(null);
    setReviewError("");
  }

  async function handleDeleteSession(sessionId) {
    if (
      !window.confirm(
        "Are you sure you want to delete this interview session? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      setDeletingId(sessionId);
      setError("");
      setSuccessNotice("");

      const response = await deleteInterviewSession(sessionId);

      setSuccessNotice(
        response.message || "Interview session deleted successfully."
      );
      await refreshDashboard();
    } catch (err) {
      console.error("Delete interview session error:", err);
      setError(
        getErrorMessage(err, "Unable to delete this interview session.")
      );
    } finally {
      setDeletingId(null);
    }
  }

  const stats = [
    {
      label: "Total Sessions",
      value: progress?.total_sessions ?? 0,
      icon: "📚",
      description: "Practice sessions created",
    },
    {
      label: "Completed Sessions",
      value: progress?.completed_sessions ?? 0,
      icon: "✓",
      description: "Sessions completed",
    },
    {
      label: "In Progress",
      value: progress?.in_progress_sessions ?? 0,
      icon: "◷",
      description: "Sessions still in progress",
    },
    {
      label: "Questions Answered",
      value: progress?.total_answers ?? 0,
      icon: "✎",
      description: "Answers submitted",
    },
  ];

  const workspaceItems = [
    {
      id: "career-path",
      icon: "🎯",
      status: "Available",
      statusType: "available",
      title: "Career Path",
      description:
        "Prepare for your selected developer role with focused interview questions.",
      detailTitle: "React Developer",
      detailText: "Your currently available preparation role",
      action: "Start Preparation",
      available: true,
    },
    {
      id: "roadmap",
      icon: "🗺️",
      status: "Coming Soon",
      statusType: "planned",
      title: "Preparation Roadmap",
      description:
        "A structured learning path for interview topics and technical concepts.",
      detailTitle: "Structured learning stages",
      detailText: "Topic-wise preparation and progress",
    },
    {
      id: "learning-center",
      icon: "📖",
      status: "Coming Soon",
      statusType: "planned",
      title: "Learning Center",
      description:
        "Concept explanations, practical examples, and knowledge checks.",
      detailTitle: "Learn before you practice",
      detailText: "Concepts, examples, and revision",
    },
    {
      id: "question-practice",
      icon: "💬",
      status: "Available",
      statusType: "available",
      title: "Question Practice",
      description:
        "Practice technical, HR, and mixed questions at different difficulty levels.",
      detailTitle: "Technical, HR, and Mixed",
      detailText: "Beginner, Intermediate, and Advanced",
      action: "Practice Questions",
      available: true,
    },
    {
      id: "coding-practice",
      icon: "💻",
      status: "Coming Soon",
      statusType: "planned",
      title: "Coding Practice",
      description:
        "Programming challenges to strengthen problem-solving skills.",
      detailTitle: "Practical coding challenges",
      detailText: "Problems, test cases, and solutions",
    },
    {
      id: "mock-interview",
      icon: "🎙️",
      status: "Coming Soon",
      statusType: "planned",
      title: "Mock Interview",
      description:
        "A guided interview simulation with a structured evaluation experience.",
      detailTitle: "Interview simulation",
      detailText: "Guided practice and evaluation",
    },
    {
      id: "performance-reports",
      icon: "📊",
      status: "Coming Soon",
      statusType: "planned",
      title: "Performance Reports",
      description:
        "Detailed insights to help identify topics that need more practice.",
      detailTitle: "Progress and answer history",
      detailText: "Based on your practice activity",
    },
  ];

  if (loading) {
    return (
      <main className="interview-page">
        <div className="interview-container">
          <p className="interview-loading">
            Loading your interview dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="interview-page">
      <div className="interview-container">
        {!isPracticing && (
          <section className="interview-hero">
            <div className="interview-hero-content">
              <span className="interview-eyebrow">
                CAREERCRAFT PK <span>·</span> INTERVIEW STUDIO
              </span>

              <h1>
                Prepare with <span>confidence.</span>
              </h1>

              <p>
                Practice role-specific interview questions, improve your
                answers, and track your preparation progress in one place.
              </p>

              <button
                type="button"
                className="interview-primary-button"
                onClick={openInterviewSetup}
              >
                Start New Practice <span>→</span>
              </button>

              <div className="interview-hero-note">
                <span className="interview-hero-note-icon">✓</span>
                <span>Build confidence, one question at a time</span>
              </div>
            </div>

            <div className="interview-hero-visual">
              <div className="interview-visual-circle">
                <span>💼</span>
              </div>

              <div className="interview-floating-note">
                <strong>Build confidence</strong>
                <span>One question at a time</span>
              </div>
            </div>
          </section>
        )}

        {error && (
          <div className="interview-error" role="alert">
            {error}
          </div>
        )}

        {successNotice && !isPracticing && (
          <div className="interview-success" role="status">
            <p>{successNotice}</p>
          </div>
        )}

        {completionMessage && !isPracticing && (
          <div className="interview-success">
            <h3>Interview Completed!</h3>
            <p>{completionMessage}</p>
          </div>
        )}

        {/* Final AI Interview Report */}
        {finalReport && !isPracticing && (
          <section className="interview-final-report">
            <div className="interview-report-header">
              <div>
                <span className="interview-eyebrow">AI PERFORMANCE REPORT</span>
                <h2>Interview Evaluation Summary</h2>
                <p>
                  Comprehensive analysis and actionable feedback generated from your answers.
                </p>
              </div>

              <button
                type="button"
                className="interview-close-button"
                onClick={() => setFinalReport(null)}
                aria-label="Close performance report"
              >
                ✕
              </button>
            </div>

            <div className="interview-report-metrics">
              <div className="interview-report-metric-card">
                <span className="interview-report-metric-label">OVERALL SCORE</span>
                <div className="interview-report-score-display">
                  <strong>
                    {finalReport.overall_score !== null
                      ? `${finalReport.overall_score}`
                      : "N/A"}
                  </strong>
                  {finalReport.overall_score !== null && <span>/ 100</span>}
                </div>
                <small>
                  {finalReport.overall_score === null
                    ? "Saved without AI evaluation"
                    : finalReport.overall_score >= 85
                    ? "Exceptional performance"
                    : finalReport.overall_score >= 70
                    ? "Good solid foundation"
                    : "Needs more preparation"}
                </small>
              </div>

              <div className="interview-report-metric-card">
                <span className="interview-report-metric-label">QUESTIONS COMPLETED</span>
                <div className="interview-report-score-display">
                  <strong>{finalReport.completed_questions}</strong>
                  <span>/ {finalReport.total_questions}</span>
                </div>
                <small>All assigned questions attempted</small>
              </div>
            </div>

            <div className="interview-report-summary">
              <h3>Performance Overview</h3>
              <p>{finalReport.performance_summary}</p>
            </div>

            <div className="interview-report-insights">
              {Array.isArray(finalReport.strongest_areas) &&
                finalReport.strongest_areas.length > 0 && (
                  <div className="interview-report-strengths">
                    <h4>Key Strengths</h4>
                    <ul>
                      {finalReport.strongest_areas.map((str, idx) => (
                        <li key={idx}>{str}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {Array.isArray(finalReport.improvements) &&
                finalReport.improvements.length > 0 && (
                  <div className="interview-report-improvements">
                    <h4>Areas for Improvement</h4>
                    <ul>
                      {finalReport.improvements.map((imp, idx) => (
                        <li key={idx}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>

            {Array.isArray(finalReport.recommendations) &&
              finalReport.recommendations.length > 0 && (
                <div className="interview-report-recommendations">
                  <h4>Recommendations for Future Preparation</h4>
                  <ul>
                    {finalReport.recommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

            <div className="interview-report-actions">
              <button
                type="button"
                className="interview-primary-button"
                onClick={openInterviewSetup}
              >
                Start Another Practice <span>→</span>
              </button>
              <button
                type="button"
                className="interview-secondary-button"
                onClick={() => setFinalReport(null)}
              >
                Back to Dashboard
              </button>
            </div>
          </section>
        )}

        {/* Interview setup */}
        {showSetup && !isPracticing && (
          <section className="interview-setup">
            <div className="interview-section-heading">
              <div>
                <span className="interview-eyebrow">NEW PRACTICE</span>
                <h2>Set Up Your Interview</h2>
                <p>Choose your interview preferences before starting.</p>
              </div>

              <button
                type="button"
                className="interview-close-button"
                onClick={closeInterviewSetup}
                disabled={creating}
                aria-label="Close interview setup"
              >
                ✕
              </button>
            </div>

            <form
              className="interview-setup-form"
              onSubmit={handleStartInterview}
            >
              <div className="interview-form-group">
                <label htmlFor="job_role">Job Role</label>
                <select
                  id="job_role"
                  name="job_role"
                  value={setupData.job_role}
                  onChange={handleSetupChange}
                  disabled={creating}
                >
                  <option value="React Developer">React Developer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="UI/UX Designer">UI/UX Designer</option>
                  <option value="Graphic Designer">Graphic Designer</option>
                  <option value="Digital Marketer">Digital Marketer</option>
                  <option value="Business Analyst">Business Analyst</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Technical Trainer">Technical Trainer</option>
                </select>
              </div>

              <div className="interview-form-group">
                <label htmlFor="interview_type">Interview Type</label>
                <select
                  id="interview_type"
                  name="interview_type"
                  value={setupData.interview_type}
                  onChange={handleSetupChange}
                  disabled={creating}
                >
                  <option value="Technical">Technical</option>
                  <option value="HR">HR</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>

              <div className="interview-form-group">
                <label htmlFor="difficulty">Difficulty Level</label>
                <select
                  id="difficulty"
                  name="difficulty"
                  value={setupData.difficulty}
                  onChange={handleSetupChange}
                  disabled={creating}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="interview-form-group">
                <label htmlFor="total_questions">Number of Questions</label>
                <select
                  id="total_questions"
                  name="total_questions"
                  value={setupData.total_questions}
                  onChange={handleSetupChange}
                  disabled={creating}
                >
                  <option value="1">1 Question</option>
                  <option value="2">2 Questions</option>
                  <option value="3">3 Questions</option>
                  <option value="5">5 Questions</option>
                </select>

                <small className="interview-question-availability">
                  Questions are dynamically generated by AI tailored to your selected role and level.
                </small>
              </div>

              <div className="interview-form-actions">
                <button
                  type="submit"
                  className="interview-primary-button"
                  disabled={creating}
                >
                  {creating ? "Generating Questions with AI..." : "Start Interview"}
                  {!creating && <span>→</span>}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Active interview */}
        {isPracticing && currentQuestion && (
          <section className="interview-practice">
            <div className="interview-practice-header">
              <div>
                <span className="interview-eyebrow">
                  INTERVIEW IN PROGRESS
                </span>

                <h2>{createdSession.session.job_role}</h2>

                <p>
                  {createdSession.session.interview_type} ·{" "}
                  {createdSession.session.difficulty}
                </p>
              </div>

              <button
                type="button"
                className="interview-close-button"
                onClick={handleFinishInterview}
                disabled={finishingInterview || savingAnswer}
              >
                {finishingInterview ? "Finishing..." : "Finish Interview"}
              </button>
            </div>

            <div className="interview-question-progress">
              <div className="interview-question-progress-info">
                <span>
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>

                <strong>
                  {Math.round(
                    ((currentQuestionIndex + 1) / questions.length) * 100
                  )}
                  %
                </strong>
              </div>

              <div className="interview-progress-track">
                <div
                  className="interview-progress-fill"
                  style={{
                    width: `${
                      ((currentQuestionIndex + 1) / questions.length) * 100
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="interview-question-card">
              <span className="interview-question-label">
                QUESTION {currentQuestionIndex + 1}
              </span>

              <h3>{currentQuestion.question}</h3>

              <form onSubmit={handleSubmitAnswer}>
                <div className="interview-form-group">
                  <label htmlFor="interview-answer">Your Answer</label>

                  <textarea
                    id="interview-answer"
                    rows={7}
                    value={answerText}
                    onChange={(event) => setAnswerText(event.target.value)}
                    placeholder="Write your answer here. Explain your understanding and include examples where possible..."
                    disabled={savingAnswer || Boolean(answerResult)}
                  />
                </div>

                {!answerResult && (
                  <button
                    type="submit"
                    className="interview-primary-button"
                    disabled={savingAnswer || !answerText.trim()}
                  >
                    {savingAnswer ? "Saving Answer..." : "Submit Answer"}
                    {!savingAnswer && <span>→</span>}
                  </button>
                )}
              </form>
            </div>

            {answerResult && (
              <div className="interview-feedback">
                <div className="interview-feedback-section">
                  <span className="interview-eyebrow">YOUR FEEDBACK</span>
                  <div className="interview-feedback-header">
                    <h3>Answer Review</h3>
                    {answerResult.score !== null && answerResult.score !== undefined && (
                      <span className="interview-ai-score">
                        Score: <strong>{answerResult.score}</strong> / 100
                      </span>
                    )}
                  </div>
                  <p>{answerResult.feedback}</p>

                  {Array.isArray(answerResult.strengths) && answerResult.strengths.length > 0 && (
                    <div className="interview-eval-list interview-strengths">
                      <strong>Strengths:</strong>
                      <ul>
                        {answerResult.strengths.map((str, idx) => (
                          <li key={idx}>{str}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(answerResult.improvements) && answerResult.improvements.length > 0 && (
                    <div className="interview-eval-list interview-improvements">
                      <strong>Areas for Improvement:</strong>
                      <ul>
                        {answerResult.improvements.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(answerResult.missing_points) && answerResult.missing_points.length > 0 && (
                    <div className="interview-eval-list interview-missing-points">
                      <strong>Missing Important Points:</strong>
                      <ul>
                        {answerResult.missing_points.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {answerResult.practical_advice && (
                    <div className="interview-eval-list interview-advice">
                      <strong>Practical Advice:</strong>
                      <p>{answerResult.practical_advice}</p>
                    </div>
                  )}
                </div>

                {currentQuestion.suggested_answer && (
                  <div className="interview-suggested-answer">
                    <h3>Suggested Answer</h3>
                    <p>{currentQuestion.suggested_answer}</p>
                  </div>
                )}

                {currentQuestion.explanation && (
                  <div className="interview-explanation">
                    <h3>Explanation</h3>
                    <p>{currentQuestion.explanation}</p>
                  </div>
                )}

                <div className="interview-practice-actions">
                  {currentQuestionIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      className="interview-primary-button"
                      onClick={handleNextQuestion}
                    >
                      Next Question <span>→</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="interview-primary-button"
                      onClick={handleFinishInterview}
                      disabled={finishingInterview}
                    >
                      {finishingInterview
                        ? "Completing..."
                        : "Complete Interview"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Dashboard */}
        {!isPracticing && (
          <>
            <section className="interview-stats-section">
              <div className="interview-stats-heading">
                <div>
                  <span className="interview-eyebrow">YOUR PROGRESS</span>
                  <h2>Preparation Overview</h2>
                </div>
              </div>

              <div className="interview-stats-grid">
                {stats.map((stat, index) => (
                  <article className="interview-stat-card" key={stat.label}>
                    <div
                      className={`interview-stat-icon interview-stat-icon-${
                        index + 1
                      }`}
                    >
                      {stat.icon}
                    </div>

                    <div className="interview-stat-content">
                      <span>{stat.label}</span>
                      <strong>{stat.value}</strong>
                      <small>{stat.description}</small>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="interview-section">
              <div className="interview-section-heading">
                <div>
                  <span className="interview-eyebrow">
                    YOUR LEARNING SPACE
                  </span>
                  <h2>Preparation Workspace</h2>
                  <p>
                    Build your interview skills through a structured
                    preparation journey.
                  </p>
                </div>
              </div>

              <div className="interview-workspace-grid">
                {workspaceItems.map((item) => (
                  <article
                    className={`interview-workspace-card ${
                      item.available
                        ? "interview-card-available"
                        : "interview-card-planned"
                    }`}
                    key={item.id}
                  >
                    <div className="interview-workspace-card-top">
                      <span className="interview-workspace-icon">
                        {item.icon}
                      </span>

                      <span
                        className={`interview-feature-status ${item.statusType}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.description}</p>

                    <div className="interview-workspace-detail">
                      <strong>{item.detailTitle}</strong>
                      <span>{item.detailText}</span>
                    </div>

                    {item.available && (
                      <button
                        type="button"
                        className="interview-workspace-link"
                        onClick={openInterviewSetup}
                      >
                        {item.action} <span>→</span>
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section className="interview-section interview-recent-section">
              <div className="interview-section-heading">
                <div>
                  <span className="interview-eyebrow">YOUR PRACTICE</span>
                  <h2>Recent Interview Sessions</h2>
                  <p>
                    Open a previous session to review your answers and
                    suggested responses.
                  </p>
                </div>
              </div>

              {sessions.length === 0 ? (
                <div className="interview-empty-state">
                  <div className="interview-empty-icon">📋</div>
                  <h3>No practice sessions yet</h3>
                  <p>
                    Start your first interview practice session to begin
                    tracking your preparation.
                  </p>

                  <button
                    type="button"
                    className="interview-primary-button"
                    onClick={openInterviewSetup}
                  >
                    Start Your First Practice <span>→</span>
                  </button>
                </div>
              ) : (
                <div className="interview-session-list">
                  {sessions.map((session) => (
                    <article
                      className="interview-session-card"
                      key={session.id}
                    >
                      <div className="interview-session-main">
                        <div className="interview-session-icon">💼</div>

                        <div className="interview-session-info">
                          <h3>{session.job_role}</h3>

                          <p>
                            {session.interview_type} · {session.difficulty}
                          </p>

                          <span>
                            {session.completed_questions} of{" "}
                            {session.total_questions} questions answered
                          </span>

                          <span>
                            {formatDate(session.created_at)}
                          </span>
                        </div>
                      </div>

                      <div className="interview-session-actions">
                        <span
                          className={`interview-status interview-status-${session.status}`}
                        >
                          {String(session.status || "").replace("_", " ")}
                        </span>

                        <button
                          type="button"
                          className="interview-review-button"
                          onClick={() => handleReviewSession(session.id)}
                        >
                          Review Session
                        </button>

                        <button
                          type="button"
                          className="interview-delete-button"
                          onClick={() => handleDeleteSession(session.id)}
                          disabled={deletingId === session.id}
                          title="Delete interview session"
                          aria-label="Delete interview session"
                        >
                          {deletingId === session.id ? (
                            "..."
                          ) : (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Previous session review */}
        {(reviewLoading || reviewError || reviewSession) && (
          <div
            className="interview-review-overlay"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeSessionReview();
              }
            }}
          >
            <section
              className="interview-review-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="interview-review-title"
            >
              <div className="interview-review-header">
                <div>
                  <span className="interview-eyebrow">
                    SESSION HISTORY
                  </span>
                  <h2 id="interview-review-title">Interview Review</h2>
                </div>

                <button
                  type="button"
                  className="interview-close-button"
                  onClick={closeSessionReview}
                  aria-label="Close session review"
                >
                  ✕
                </button>
              </div>

              {reviewLoading && (
                <p className="interview-loading">
                  Loading session details...
                </p>
              )}

              {reviewError && (
                <div className="interview-error" role="alert">
                  {reviewError}
                </div>
              )}

              {reviewSession && (
                <>
                  <div className="interview-review-summary">
                    <h3>{reviewSession.session.job_role}</h3>
                    <p>
                      {reviewSession.session.interview_type} ·{" "}
                      {reviewSession.session.difficulty}
                    </p>
                    <span>
                      {reviewSession.session.completed_questions} of{" "}
                      {reviewSession.session.total_questions} questions
                      answered
                    </span>
                    <span>
                      Status:{" "}
                      {String(reviewSession.session.status || "").replace(
                        "_",
                        " "
                      )}
                    </span>
                    <span>
                      Started: {formatDate(reviewSession.session.created_at)}
                    </span>
                  </div>

                  {reviewSession.answers?.length > 0 ? (
                    <div className="interview-review-answers">
                      {reviewSession.answers.map((answer, index) => (
                        <article
                          className="interview-review-answer"
                          key={answer.answer_id || answer.question_id}
                        >
                          <span className="interview-question-label">
                            QUESTION {index + 1}
                          </span>

                          <h3>{answer.question}</h3>

                          <div>
                            <h4>Your Answer</h4>
                            <p>{answer.user_answer}</p>
                          </div>

                          {answer.feedback && (
                            <div>
                              <h4>
                                Feedback
                                {answer.score !== null && answer.score !== undefined ? ` (Score: ${answer.score}/100)` : ""}
                              </h4>
                              <p>{answer.feedback}</p>
                            </div>
                          )}

                          {Array.isArray(answer.strengths) && answer.strengths.length > 0 && (
                            <div className="interview-eval-list interview-strengths">
                              <strong>Strengths:</strong>
                              <ul>
                                {answer.strengths.map((str, idx) => (
                                  <li key={idx}>{str}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {Array.isArray(answer.improvements) && answer.improvements.length > 0 && (
                            <div className="interview-eval-list interview-improvements">
                              <strong>Areas for Improvement:</strong>
                              <ul>
                                {answer.improvements.map((imp, idx) => (
                                  <li key={idx}>{imp}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {Array.isArray(answer.missing_points) && answer.missing_points.length > 0 && (
                            <div className="interview-eval-list interview-missing-points">
                              <strong>Missing Important Points:</strong>
                              <ul>
                                {answer.missing_points.map((pt, idx) => (
                                  <li key={idx}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {answer.practical_advice && (
                            <div className="interview-eval-list interview-advice">
                              <strong>Practical Advice:</strong>
                              <p>{answer.practical_advice}</p>
                            </div>
                          )}

                          {answer.suggested_answer && (
                            <div>
                              <h4>Suggested Answer</h4>
                              <p>{answer.suggested_answer}</p>
                            </div>
                          )}

                          {answer.explanation && (
                            <div>
                              <h4>Explanation</h4>
                              <p>{answer.explanation}</p>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="interview-empty-state">
                      <div className="interview-empty-icon">📝</div>
                      <h3>No answers saved yet</h3>
                      <p>
                        This session does not have any submitted answers to
                        review.
                      </p>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default InterviewPreparation;
