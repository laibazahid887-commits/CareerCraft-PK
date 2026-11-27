
const pool = require("../config/db");
const {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  generateInterviewSessionReport,
} = require("../services/aiInterviewService");

const allowedTypes = ["Technical", "HR", "Mixed"];
const allowedDifficulties = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

const MAX_QUESTIONS = 5;

// Validate a numeric ID
const isValidId = (id) => /^\d+$/.test(String(id));

// Helper: Parse stored feedback safely (supports both JSON payload and legacy plain string)
function parseStoredFeedback(feedbackStr) {
  if (!feedbackStr) {
    return {
      summary: "",
      strengths: [],
      improvements: [],
      missing_points: [],
      practical_advice: "",
      ai_evaluated: false,
    };
  }

  try {
    const parsed = JSON.parse(feedbackStr);
    if (parsed && typeof parsed === "object" && parsed.summary !== undefined) {
      return {
        summary: parsed.summary || "",
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
        missing_points: Array.isArray(parsed.missing_points) ? parsed.missing_points : [],
        practical_advice: parsed.practical_advice || "",
        ai_evaluated: Boolean(parsed.ai_evaluated),
      };
    }
  } catch {}

  return {
    summary: feedbackStr,
    strengths: [],
    improvements: [],
    missing_points: [],
    practical_advice: "",
    ai_evaluated: false,
  };
}

// 1. Get interview questions
const getQuestions = async (req, res) => {
  try {
    const {
      job_role,
      interview_type,
      difficulty,
      limit = 20,
    } = req.query;

    if (
      job_role !== undefined &&
      (typeof job_role !== "string" ||
        !job_role.trim() ||
        job_role.trim().length > 120)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid job role",
      });
    }

    if (
      interview_type &&
      !allowedTypes.includes(interview_type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview type",
        allowedTypes,
      });
    }

    if (
      difficulty &&
      !allowedDifficulties.includes(difficulty)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty",
        allowedDifficulties,
      });
    }

    const questionLimit = Number(limit);

    if (
      !Number.isInteger(questionLimit) ||
      questionLimit < 1 ||
      questionLimit > MAX_QUESTIONS
    ) {
      return res.status(400).json({
        success: false,
        message: `Limit must be between 1 and ${MAX_QUESTIONS}`,
      });
    }

    const values = [];
    const conditions = ["is_active = TRUE"];

    if (job_role) {
      values.push(job_role.trim());
      conditions.push(`job_role = $${values.length}`);
    }

    if (interview_type && interview_type !== "Mixed") {
      values.push(interview_type);
      conditions.push(`interview_type = $${values.length}`);
    }

    if (difficulty) {
      values.push(difficulty);
      conditions.push(`difficulty = $${values.length}`);
    }

    values.push(questionLimit);

    const result = await pool.query(
      `SELECT id, job_role, interview_type, difficulty,
              question, suggested_answer, explanation
       FROM interview_questions
       WHERE ${conditions.join(" AND ")}
       ORDER BY id
       LIMIT $${values.length}`,
      values
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get interview questions failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve interview questions",
    });
  }
};

// 2. Create a practice session with AI-generated questions
const createSession = async (req, res) => {
  try {
    const {
      job_role,
      interview_type,
      difficulty,
      total_questions = 3,
    } = req.body || {};

    if (
      typeof job_role !== "string" ||
      !job_role.trim() ||
      job_role.trim().length > 120
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid job role is required",
      });
    }

    if (!allowedTypes.includes(interview_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview type",
        allowedTypes,
      });
    }

    if (!allowedDifficulties.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty",
        allowedDifficulties,
      });
    }

    if (
      !Number.isInteger(total_questions) ||
      total_questions < 1 ||
      total_questions > MAX_QUESTIONS
    ) {
      return res.status(400).json({
        success: false,
        message: `Total questions must be between 1 and ${MAX_QUESTIONS}`,
      });
    }

    // 1. Generate AI questions BEFORE creating the database session.
    // If AI generation fails, no empty session will be created.
    let generatedQuestions;
    try {
      generatedQuestions = await generateInterviewQuestions({
        jobRole: job_role.trim(),
        interviewType: interview_type,
        difficulty,
        count: total_questions,
      });
    } catch (aiError) {
      console.error("AI question generation failed:", aiError.message);
      return res.status(500).json({
        success: false,
        message: `AI question generation failed: ${aiError.message}`,
      });
    }

    // 2. Inside a transaction, create session and insert its generated questions.
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const sessionResult = await client.query(
        `INSERT INTO interview_sessions (
           user_id,
           job_role,
           interview_type,
           difficulty,
           total_questions
         )
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          req.user.id,
          job_role.trim(),
          interview_type,
          difficulty,
          generatedQuestions.length,
        ]
      );

      const session = sessionResult.rows[0];
      const insertedQuestions = [];

      for (const q of generatedQuestions) {
        const questionResult = await client.query(
          `INSERT INTO interview_questions (
             session_id,
             job_role,
             interview_type,
             difficulty,
             question,
             suggested_answer,
             explanation,
             is_active
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
           RETURNING id, job_role, interview_type, difficulty,
                     question, suggested_answer, explanation`,
          [
            session.id,
            session.job_role,
            session.interview_type,
            session.difficulty,
            q.question,
            q.suggested_answer,
            q.explanation,
          ]
        );
        insertedQuestions.push(questionResult.rows[0]);
      }

      await client.query("COMMIT");

      return res.status(201).json({
        success: true,
        message: "Interview session created successfully",
        data: {
          session,
          questions: insertedQuestions,
        },
      });
    } catch (dbError) {
      await client.query("ROLLBACK");
      console.error("Database session creation failed:", dbError.message);
      return res.status(500).json({
        success: false,
        message: "Unable to create interview session in database",
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Create interview session failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create interview session",
    });
  }
};

// 3. Get user's session history
const getSessions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM interview_sessions
       WHERE user_id = $1
       ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get interview sessions failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve interview sessions",
    });
  }
};

// 4. Get a particular session
const getSessionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session ID",
      });
    }

    const sessionResult = await pool.query(
      `SELECT *
       FROM interview_sessions
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (!sessionResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found",
      });
    }

    const answersResult = await pool.query(
      `SELECT
         a.id AS answer_id,
         a.question_id,
         a.user_answer,
         a.feedback,
         a.score,
         a.created_at,
         a.updated_at,
         q.question,
         q.suggested_answer,
         q.explanation,
         q.interview_type,
         q.difficulty
       FROM interview_answers a
       JOIN interview_questions q ON q.id = a.question_id
       WHERE a.session_id = $1
       ORDER BY a.id`,
      [id]
    );

    const parsedAnswers = answersResult.rows.map((row) => {
      const details = parseStoredFeedback(row.feedback);
      return {
        ...row,
        feedback: details.summary,
        strengths: details.strengths,
        improvements: details.improvements,
        missing_points: details.missing_points,
        practical_advice: details.practical_advice,
        ai_evaluated: details.ai_evaluated,
      };
    });

    const evaluatedScores = parsedAnswers
      .filter((a) => typeof a.score === "number")
      .map((a) => a.score);
    const overallScore =
      evaluatedScores.length > 0
        ? Math.round(
            evaluatedScores.reduce((sum, s) => sum + s, 0) /
              evaluatedScores.length
          )
        : null;

    return res.status(200).json({
      success: true,
      data: {
        session: {
          ...sessionResult.rows[0],
          overall_score: overallScore,
        },
        answers: parsedAnswers,
      },
    });
  } catch (error) {
    console.error("Get interview session failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve interview session",
    });
  }
};

// 5. Save or update an answer
const saveAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { question_id, user_answer } = req.body || {};

    if (!isValidId(id) || !isValidId(question_id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session or question ID",
      });
    }

    if (
      typeof user_answer !== "string" ||
      !user_answer.trim() ||
      user_answer.trim().length > 10000
    ) {
      return res.status(400).json({
        success: false,
        message: "Answer is required and must not exceed 10,000 characters",
      });
    }

    const sessionResult = await pool.query(
      `SELECT *
       FROM interview_sessions
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (!sessionResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found",
      });
    }

    const session = sessionResult.rows[0];

    if (session.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Completed sessions cannot be edited",
      });
    }

    const questionResult = await pool.query(
      `SELECT id, question, suggested_answer, explanation
       FROM interview_questions
       WHERE id = $1
         AND (session_id = $2 OR (session_id IS NULL AND job_role = $3 AND difficulty = $4))
         AND is_active = TRUE`,
      [
        question_id,
        id,
        session.job_role,
        session.difficulty,
      ]
    );

    if (!questionResult.rows.length) {
      return res.status(400).json({
        success: false,
        message: "This question does not belong to the selected session",
      });
    }

    const answer = user_answer.trim();
    const currentQ = questionResult.rows[0];

    let feedback = null;
    let score = null;
    let strengths = [];
    let improvements = [];
    let missing_points = [];
    let practical_advice = "";
    let aiEvaluated = false;

    // Evaluate answer using AI, safely falling back without generating fake evaluation
    try {
      const evaluation = await evaluateInterviewAnswer({
        jobRole: session.job_role,
        interviewType: session.interview_type,
        difficulty: session.difficulty,
        question: currentQ.question,
        suggestedAnswer: currentQ.suggested_answer,
        userAnswer: answer,
      });

      score = evaluation.score;
      feedback = evaluation.feedback;
      strengths = evaluation.strengths || [];
      improvements = evaluation.improvements || [];
      missing_points = evaluation.missing_points || [];
      practical_advice = evaluation.practical_advice || "";
      aiEvaluated = true;
    } catch (aiErr) {
      console.warn("AI answer evaluation unavailable, saving answer safely:", aiErr.message);
      feedback = "AI evaluation is temporarily unavailable for this answer. Your answer has been saved successfully.";
      score = null;
      aiEvaluated = false;
    }

    const storedFeedback = JSON.stringify({
      summary: feedback,
      strengths,
      improvements,
      missing_points,
      practical_advice,
      ai_evaluated: aiEvaluated,
    });

    const result = await pool.query(
      `INSERT INTO interview_answers (
         session_id,
         question_id,
         user_answer,
         feedback,
         score
       )
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (session_id, question_id)
       DO UPDATE SET
         user_answer = EXCLUDED.user_answer,
         feedback = EXCLUDED.feedback,
         score = EXCLUDED.score,
         updated_at = NOW()
       RETURNING *`,
      [id, question_id, answer, storedFeedback, score]
    );

    const countResult = await pool.query(
      `SELECT COUNT(*)::INTEGER AS completed_questions
       FROM interview_answers
       WHERE session_id = $1`,
      [id]
    );

    const completedQuestions =
      countResult.rows[0].completed_questions;

    await pool.query(
      `UPDATE interview_sessions
       SET completed_questions = $1
       WHERE id = $2 AND user_id = $3`,
      [completedQuestions, id, req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: "Answer saved successfully",
      data: {
        ...result.rows[0],
        feedback,
        strengths,
        improvements,
        missing_points,
        practical_advice,
        ai_evaluated: aiEvaluated,
      },
    });
  } catch (error) {
    console.error("Save interview answer failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save interview answer",
    });
  }
};

// 6. Complete a practice session and generate Final AI Interview Report
const completeSession = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session ID",
      });
    }

    let sessionResult = await pool.query(
      `UPDATE interview_sessions
       SET status = 'completed',
           completed_at = NOW()
       WHERE id = $1
         AND user_id = $2
         AND status = 'in_progress'
       RETURNING *`,
      [id, req.user.id]
    );

    let session;
    if (sessionResult.rows.length) {
      session = sessionResult.rows[0];
    } else {
      const checkResult = await pool.query(
        `SELECT * FROM interview_sessions WHERE id = $1 AND user_id = $2`,
        [id, req.user.id]
      );
      if (!checkResult.rows.length) {
        return res.status(404).json({
          success: false,
          message: "Interview session not found",
        });
      }
      session = checkResult.rows[0];
    }

    const answersResult = await pool.query(
      `SELECT
         a.id AS answer_id,
         a.question_id,
         a.user_answer,
         a.feedback,
         a.score,
         a.created_at,
         q.question,
         q.suggested_answer,
         q.explanation,
         q.interview_type,
         q.difficulty
       FROM interview_answers a
       JOIN interview_questions q ON q.id = a.question_id
       WHERE a.session_id = $1
       ORDER BY a.id`,
      [id]
    );

    const parsedAnswers = answersResult.rows.map((row) => {
      const details = parseStoredFeedback(row.feedback);
      return {
        ...row,
        feedback: details.summary,
        strengths: details.strengths,
        improvements: details.improvements,
        missing_points: details.missing_points,
        practical_advice: details.practical_advice,
        ai_evaluated: details.ai_evaluated,
      };
    });

    const evaluatedScores = parsedAnswers
      .filter((a) => typeof a.score === "number")
      .map((a) => a.score);
    const overallScore =
      evaluatedScores.length > 0
        ? Math.round(
            evaluatedScores.reduce((sum, s) => sum + s, 0) /
              evaluatedScores.length
          )
        : null;

    const reportDetails = await generateInterviewSessionReport({
      jobRole: session.job_role,
      interviewType: session.interview_type,
      difficulty: session.difficulty,
      answers: parsedAnswers,
    });

    return res.status(200).json({
      success: true,
      message: "Interview session completed successfully",
      data: {
        session: {
          ...session,
          overall_score: overallScore,
        },
        report: {
          overall_score: overallScore,
          completed_questions: parsedAnswers.length,
          total_questions: session.total_questions,
          performance_summary: reportDetails.performance_summary,
          strongest_areas: reportDetails.strongest_areas,
          improvements: reportDetails.improvements,
          recommendations: reportDetails.recommendations,
          answers: parsedAnswers,
        },
      },
    });
  } catch (error) {
    console.error("Complete interview session failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to complete interview session",
    });
  }
};

// 7. Get user progress
const getProgress = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*)::INTEGER AS total_sessions,
         COUNT(*) FILTER (
           WHERE status = 'completed'
         )::INTEGER AS completed_sessions,
         COUNT(*) FILTER (
           WHERE status = 'in_progress'
         )::INTEGER AS in_progress_sessions,
         COALESCE(SUM(completed_questions), 0)::INTEGER
           AS total_answers
       FROM interview_sessions
       WHERE user_id = $1`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Get interview progress failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve interview progress",
    });
  }
};

// 8. Delete interview session
const deleteSession = async (req, res) => {
  const sessionId = parseInt(req.params.id, 10);

  if (Number.isNaN(sessionId) || sessionId <= 0) {
    return res.status(400).json({
      success: false,
      message: "A valid session ID is required",
    });
  }

  const client = await pool.connect();

  try {
    // 1. Verify session exists and check ownership
    const sessionCheck = await client.query(
      `SELECT id, user_id FROM interview_sessions WHERE id = $1`,
      [sessionId]
    );

    if (sessionCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found",
      });
    }

    if (Number(sessionCheck.rows[0].user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this session",
      });
    }

    // 2. Perform deletion inside transaction
    await client.query("BEGIN");

    // Delete associated answers first
    await client.query(
      `DELETE FROM interview_answers WHERE session_id = $1`,
      [sessionId]
    );

    // Delete AI-generated questions specific to this session (seed questions where session_id IS NULL are never touched)
    await client.query(
      `DELETE FROM interview_questions WHERE session_id = $1 AND session_id IS NOT NULL`,
      [sessionId]
    );

    // Delete the session record
    const deleteResult = await client.query(
      `DELETE FROM interview_sessions WHERE id = $1 AND user_id = $2 RETURNING id`,
      [sessionId, req.user.id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Interview session deleted successfully",
      data: {
        deleted_id: deleteResult.rows[0]?.id || sessionId,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Delete interview session failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete interview session",
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getQuestions,
  createSession,
  getSessions,
  getSessionById,
  saveAnswer,
  completeSession,
  getProgress,
  deleteSession,
};
