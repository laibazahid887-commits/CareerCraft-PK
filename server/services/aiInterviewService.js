const https = require("https");

const GEMINI_INTERACTIONS_HOST = "generativelanguage.googleapis.com";
const GEMINI_INTERACTIONS_PATH = "/v1beta/interactions";
const FALLBACK_MODEL = "gemini-flash-lite-latest";

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  if (!apiKey || !apiKey.trim()) {
    throw new Error("Gemini API key is not configured. Please set GEMINI_API_KEY in the server .env file.");
  }

  return { apiKey: apiKey.trim(), model: model.trim() };
}

/**
 * Execute an HTTPS POST request to the Gemini Interactions API
 */
function sendInteractionRequest(payload, apiKey, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);

    const options = {
      hostname: GEMINI_INTERACTIONS_HOST,
      port: 443,
      path: GEMINI_INTERACTIONS_PATH,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
        "Content-Length": Buffer.byteLength(postData),
      },
      timeout: timeoutMs,
    };

    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          statusMessage: res.statusMessage,
          body,
        });
      });
    });

    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Gemini Interactions API request timed out after ${timeoutMs}ms.`));
    });

    req.on("error", (err) => {
      reject(new Error(`Network error calling Gemini Interactions API: ${err.message}`));
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Extract text content from an Interaction resource object
 */
function extractInteractionText(interactionData) {
  if (typeof interactionData.output_text === "string" && interactionData.output_text.trim()) {
    return interactionData.output_text.trim();
  }

  if (Array.isArray(interactionData.steps)) {
    for (const step of interactionData.steps) {
      if (step.type === "model_output" && Array.isArray(step.content)) {
        const textParts = step.content
          .filter((c) => c && c.type === "text" && typeof c.text === "string")
          .map((c) => c.text);
        if (textParts.length > 0) {
          return textParts.join("\n").trim();
        }
      }
    }
  }

  if (Array.isArray(interactionData.candidates)) {
    const parts = interactionData.candidates[0]?.content?.parts;
    if (Array.isArray(parts)) {
      return parts.map((p) => p.text || "").join("\n").trim();
    }
  }

  throw new Error("Gemini Interactions API returned an interaction without text content.");
}

/**
 * Execute an interaction request with automatic retry on 503 temporary demand spikes
 */
async function executeWithRetry(payload, apiKey, maxRetries = 2) {
  let res;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    res = await sendInteractionRequest(payload, apiKey, 25000);
    if (res && res.statusCode === 503 && attempt < maxRetries) {
      console.warn(`Gemini Interactions API 503 spike (attempt ${attempt + 1}). Retrying in 1.5s...`);
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }
    break;
  }
  return res;
}

/**
 * Call the Gemini Interactions API with structured JSON output and demand-spike resilience
 */
async function callGemini(systemPrompt, userPrompt) {
  const { apiKey, model } = getGeminiConfig();

  const buildPayload = (targetModel) => ({
    model: targetModel,
    system_instruction: systemPrompt,
    input: userPrompt,
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
    },
  });

  let response;

  try {
    // Attempt with the primary configured model (e.g. gemini-3.8-flash)
    response = await executeWithRetry(buildPayload(model), apiKey, 1);
  } catch (primaryErr) {
    if (model !== FALLBACK_MODEL) {
      console.warn(`Primary model ${model} request failed (${primaryErr.message}). Using high-availability fallback ${FALLBACK_MODEL}...`);
      response = await executeWithRetry(buildPayload(FALLBACK_MODEL), apiKey, 2);
    } else {
      throw primaryErr;
    }
  }

  // If the primary model returned 503 (demand spike) or 429 (rate limit on Free Tier), switch to fallback
  if (response && (response.statusCode === 503 || response.statusCode === 429) && model !== FALLBACK_MODEL) {
    console.warn(`Model ${model} returned HTTP ${response.statusCode}. Using high-availability fallback: ${FALLBACK_MODEL}...`);
    response = await executeWithRetry(buildPayload(FALLBACK_MODEL), apiKey, 2);
  }

  if (response.statusCode < 200 || response.statusCode >= 300) {
    let errorMessage = `Gemini API error (HTTP ${response.statusCode})`;
    try {
      const errorJson = JSON.parse(response.body);
      if (errorJson.error?.message) {
        errorMessage = errorJson.error.message;
      }
    } catch {
      // Keep default error message
    }

    if (response.statusCode === 429) {
      errorMessage = "Gemini API rate limit reached. Please wait a moment and try again.";
    }
    throw new Error(errorMessage);
  }

  let parsedInteraction;
  try {
    parsedInteraction = JSON.parse(response.body);
  } catch (parseErr) {
    throw new Error(`Failed to parse interaction response: ${parseErr.message}`);
  }

  const rawText = extractInteractionText(parsedInteraction);

  const cleanedText = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleanedText);
  } catch (jsonErr) {
    throw new Error(`Failed to parse model JSON output: ${jsonErr.message}`);
  }
}

/**
 * Generate interview questions using the Interactions API
 */
async function generateInterviewQuestions({ jobRole, interviewType, difficulty, count }) {
  const systemPrompt = `You are an expert technical and HR interviewer for CareerCraft PK.
Generate realistic, high-quality, original interview questions tailored specifically for the given job role, interview type, and difficulty level.
Guidelines:
- Technical interviews: test domain-specific practical skills, modern frameworks, architecture, and problem solving.
- HR interviews: test communication, teamwork, conflict resolution, situational judgment, and workplace culture.
- Mixed interviews: include both technical core questions and behavioral/HR questions in balanced proportion.
- Beginner: foundational concepts, terminology, basic scenarios.
- Intermediate: practical trade-offs, real-world patterns, debugging, workflow.
- Advanced: system design, optimization, edge cases, leadership, complex scenarios.
- Avoid repetitive, overly generic, or trick questions.
Return a valid JSON array of exactly the requested number of question objects. Each object must have:
- "question": Clear, professional interview question string.
- "suggested_answer": A comprehensive, exemplary answer demonstrating best practices.
- "explanation": Why interviewers ask this and key concepts/keywords expected.
Do not wrap in markdown quotes. Return pure JSON array.`;

  const userPrompt = `Job Role: ${jobRole}
Interview Type: ${interviewType} (Technical, HR, or Mixed)
Difficulty Level: ${difficulty} (Beginner, Intermediate, or Advanced)
Number of Questions: ${count}

Generate exactly ${count} interview question(s) matching these specifications.`;

  const parsed = await callGemini(systemPrompt, userPrompt);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("AI failed to generate a list of questions.");
  }

  return parsed.map((item, index) => ({
    question: String(item.question || `Question ${index + 1}`).trim(),
    suggested_answer: String(item.suggested_answer || "").trim(),
    explanation: String(item.explanation || "").trim(),
  }));
}

/**
 * Evaluate user's answer using the Interactions API
 */
async function evaluateInterviewAnswer({ jobRole, interviewType, difficulty, question, suggestedAnswer, userAnswer }) {
  const systemPrompt = `You are an expert interview coach evaluating a candidate's answer for CareerCraft PK.
Evaluate the candidate's answer objectively, critically, and constructively against the question and suggested answer.
Grading Criteria (Score 0-100):
- 90-100: Exceptional, fully accurate, comprehensive with real-world examples and depth.
- 75-89: Good solid answer, covers main concepts accurately with minor omissions.
- 50-74: Partially correct or surface-level; misses essential principles.
- Below 50: Inaccurate, misleading, or fails to address the core question.
Do not hand out high scores blindly. Base the score on conceptual depth, clarity, and relevance, NOT merely on answer length.

Return a valid JSON object with:
- "score": An integer between 0 and 100 based on the grading criteria.
- "feedback": Honest, constructive summary of the answer quality (2-4 sentences).
- "strengths": An array of 1-3 specific strong points in the user's answer.
- "improvements": An array of 1-3 specific areas that need improvement.
- "missing_points": An array of 1-3 critical concepts or key details the candidate missed or should have included.
- "practical_advice": Practical advice to improve the answer and delivery for real interviews.
Do not wrap in markdown quotes. Return pure JSON object.`;

  const userPrompt = `Job Role: ${jobRole}
Interview Type: ${interviewType}
Difficulty: ${difficulty}
Question: ${question}
Suggested Answer Reference: ${suggestedAnswer}
Candidate's Answer: ${userAnswer}

Provide an honest, objective, and constructive evaluation.`;

  const result = await callGemini(systemPrompt, userPrompt);

  const score = typeof result.score === "number" ? Math.min(100, Math.max(0, Math.round(result.score))) : null;
  const feedback = typeof result.feedback === "string" ? result.feedback.trim() : "Good effort. Review the suggested answer for key points.";
  const strengths = Array.isArray(result.strengths) ? result.strengths.map(String) : [];
  const improvements = Array.isArray(result.improvements) ? result.improvements.map(String) : [];
  const missingPoints = Array.isArray(result.missing_points) ? result.missing_points.map(String) : [];
  const practicalAdvice = typeof result.practical_advice === "string" ? result.practical_advice.trim() : "";

  return {
    score,
    feedback,
    strengths,
    improvements,
    missing_points: missingPoints,
    practical_advice: practicalAdvice,
  };
}

/**
 * Generate a comprehensive summary report for a completed interview session
 */
async function generateInterviewSessionReport({ jobRole, interviewType, difficulty, answers }) {
  const evaluatedAnswers = answers.filter((a) => typeof a.score === "number");
  const averageScore = evaluatedAnswers.length > 0
    ? Math.round(evaluatedAnswers.reduce((sum, a) => sum + a.score, 0) / evaluatedAnswers.length)
    : null;

  try {
    const systemPrompt = `You are a senior hiring manager and career coach for CareerCraft PK.
Generate a holistic final interview performance report for a candidate who just completed an interview practice session.
Return a valid JSON object with:
- "performance_summary": A 2-4 sentence executive overview of the candidate's overall performance.
- "strongest_areas": An array of 2-4 prominent strengths demonstrated across the answers.
- "improvements": An array of 2-4 key areas where the candidate needs the most development.
- "recommendations": An array of 2-4 practical, actionable recommendations for future interview preparation.
Do not wrap in markdown quotes. Return pure JSON object.`;

    const qaSummary = answers
      .map(
        (a, i) =>
          `Q${i + 1}: ${a.question}\nAnswer: ${a.user_answer}\nScore: ${
            a.score !== null ? a.score : "Not scored"
          }\nFeedback: ${a.feedback || ""}`
      )
      .join("\n\n");

    const userPrompt = `Job Role: ${jobRole}
Interview Type: ${interviewType}
Difficulty: ${difficulty}
Overall Average Score: ${averageScore !== null ? `${averageScore}/100` : "No scores recorded"}
Number of Questions Answered: ${answers.length}

Candidate Session Details:
${qaSummary}

Synthesize a professional, motivating, and actionable performance review.`;

    const result = await callGemini(systemPrompt, userPrompt);

    return {
      performance_summary:
        typeof result.performance_summary === "string"
          ? result.performance_summary.trim()
          : `Completed ${answers.length} question(s) for the ${jobRole} interview practice session.`,
      strongest_areas: Array.isArray(result.strongest_areas) ? result.strongest_areas.map(String) : [],
      improvements: Array.isArray(result.improvements) ? result.improvements.map(String) : [],
      recommendations: Array.isArray(result.recommendations) ? result.recommendations.map(String) : [],
    };
  } catch (error) {
    console.warn("AI session report generation unavailable, using fallback:", error.message);
    let summary = `You have completed ${answers.length} question(s) for the ${jobRole} practice session.`;
    if (averageScore !== null) {
      if (averageScore >= 80) {
        summary += " Overall, you demonstrated a strong command of the core topics with clear communication.";
      } else if (averageScore >= 60) {
        summary += " You showed good foundational knowledge with room to provide deeper explanations.";
      } else {
        summary += " Continued revision of essential concepts and practical exercises will help boost your confidence.";
      }
    }

    return {
      performance_summary: summary,
      strongest_areas: ["Committed practice", "Structured answer attempts"],
      improvements: ["Review suggested answers for technical keywords and detailed structure"],
      recommendations: ["Practice speaking out loud and timing your responses", "Re-attempt questions you found challenging"],
    };
  }
}
/**
 * Generate structured portfolio content from the user's CV data
 */
async function generatePortfolio(cvData) {
  if (!cvData || typeof cvData !== "object" || Array.isArray(cvData)) {
    throw new Error("Valid CV data is required to generate a portfolio.");
  }

  const systemPrompt = `You are a professional portfolio content writer and web portfolio designer for CareerCraft PK.

Your task is to transform the user's existing CV data into polished, professional portfolio content.

Important rules:
- Use ONLY facts provided in the CV data.
- Do not invent work experience, companies, education, skills, projects, achievements, dates, or contact details.
- You may improve wording, grammar, clarity, and professional presentation.
- Keep the content suitable for a modern personal portfolio website.
- If information is missing, return an empty string or empty array for that field.
- Keep project descriptions concise and meaningful.
- Do not add fake statistics or unsupported claims.

Return a valid JSON object with exactly these fields:

{
  "name": "Candidate's name",
  "title": "Professional title",
  "tagline": "Short professional introduction",
  "about": "Polished about section",
  "skills": ["Skill 1", "Skill 2"],
  "experience": [
    {
      "role": "Job title",
      "company": "Company name",
      "period": "Employment period",
      "description": "Experience description"
    }
  ],
  "education": [
    {
      "degree": "Degree or qualification",
      "institution": "Institution name",
      "period": "Study period",
      "description": "Additional details"
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "description": "Project description",
      "technologies": ["Technology 1", "Technology 2"],
      "link": "Project URL"
    }
  ],
  "contact": {
    "email": "Email address",
    "phone": "Phone number",
    "location": "Location",
    "linkedin": "LinkedIn URL",
    "website": "Portfolio or website URL"
  }
}

Return pure JSON only. Do not include markdown or additional commentary.`;

  const userPrompt = `Create portfolio content using this CV data:

${JSON.stringify(cvData, null, 2)}

Generate professional content while preserving the candidate's actual information.`;

  const result = await callGemini(systemPrompt, userPrompt);

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("AI failed to generate valid portfolio content.");
  }

  return {
    name: String(result.name || "").trim(),
    title: String(result.title || "").trim(),
    tagline: String(result.tagline || "").trim(),
    about: String(result.about || "").trim(),

    skills: Array.isArray(result.skills)
      ? result.skills.map(String)
      : [],

    experience: Array.isArray(result.experience)
      ? result.experience
      : [],

    education: Array.isArray(result.education)
      ? result.education
      : [],

    projects: Array.isArray(result.projects)
      ? result.projects
      : [],

    contact: {
      email: String(result.contact?.email || "").trim(),
      phone: String(result.contact?.phone || "").trim(),
      location: String(result.contact?.location || "").trim(),
      linkedin: String(result.contact?.linkedin || "").trim(),
      website: String(result.contact?.website || "").trim(),
    },
  };
}
module.exports = {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  generateInterviewSessionReport,
  generatePortfolio,
};
