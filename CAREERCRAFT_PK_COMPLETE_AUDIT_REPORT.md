# CAREERCRAFT PK — COMPLETE PROJECT AUDIT & INFORMATION REPORT

**Audit Date:** November 19, 2026  
**Project:** CareerCraft PK  
**Mode:** Complete Functional & Architectural Inspection (Read-Only)  
**Status:** Verification & Audit Complete — Zero Code or Database Modifications Made  

---

## 1. PROJECT OVERVIEW

### 1.1 Project Purpose
CareerCraft PK is a full-stack career development and job readiness platform designed primarily for students, job seekers, and early-career professionals in Pakistan. The application combines career exploration, self-assessment, automated job description analysis, learning roadmap generation, professional CV building, ATS resume compatibility checking, job application tracking, and role-based interview preparation.

### 1.2 Tech Stack Architecture
- **Frontend Framework:** React 19.2.8 with Vite 8.3.0
- **Routing:** React Router DOM 7.18.4 (Client-side routing with Public and Protected Route layouts)
- **State & Context:** React Context API (`AuthContext`), React component state, Browser `localStorage` and `sessionStorage`
- **Rich Text & Document Export:** TipTap Core & StarterKit 3.32.0, DOMPurify 3.4.17, jsPDF 4.2.1
- **HTTP Client:** Axios 1.20.0
- **Backend Framework:** Node.js (v24.16.0) with Express 5.3.0 (CommonJS modules)
- **Database:** PostgreSQL 16+ via `pg` connection pool (`pg` 8.23.1)
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken` 9.0.3), Password Hashing (`bcrypt` 6.0.0, 12 salt rounds)
- **File Processing & Multipart:** Multer 2.5.0 (memory storage), `file-type` 22.3.0 (magic number validation), `pdf-parse` 2.4.5 (PDF text extraction), `mammoth` 1.13.0 (DOCX text extraction)
- **Cross-Origin Resource Sharing:** CORS 2.8.6 (pinned to `http://localhost:5173`)
- **Styling Architecture:** Pure CSS3 per-page stylesheets, CSS Variables, Flexbox, Grid, Media Queries, Inter web font

### 1.3 System Runtime Status
- **PostgreSQL Database:** Running locally on port `5432` (`careercraft_pk`).
- **Express Backend:** Running on port `4000` (`http://localhost:4000`).
- **React Frontend:** Running on port `5173` (`http://localhost:5173`).
- **Health Check:** `GET /api/health` -> HTTP 200 `{ success: true, message: "CareerCraft PK backend is healthy" }`.
- **Database Test:** `GET /api/db-test` -> HTTP 200 `{ success: true, message: "PostgreSQL connected successfully" }`.

---

## 2. COMPLETE PROJECT STRUCTURE

```
CareerCraft PK/
├── careercraft/                         # Frontend Application (React + Vite)
│   ├── .env                             # Frontend environment variables
│   ├── index.html                       # HTML5 entry shell with Inter font links
│   ├── package.json                     # Frontend dependencies & npm scripts
│   ├── vite.config.js                   # Vite configuration with @vitejs/plugin-react
│   ├── public/                          # Static public assets
│   │   ├── favicon.svg                  # Browser tab icon
│   │   └── icons.svg                    # SVG sprite symbols
│   └── src/
│       ├── main.jsx                     # Application bootstrap (StrictMode, ReactDOM)
│       ├── App.jsx                      # Route configurations (Public vs. Protected)
│       ├── App.css                      # Global app style overrides (currently empty)
│       ├── index.css                    # CSS resets, root variables, typography
│       ├── assets/                      # Bundled image assets (hero.png, react.svg, vite.svg)
│       ├── components/                  # Reusable layout and navigation components
│       │   ├── MainLayout.jsx           # Public wrapper rendering Navbar + Outlet
│       │   ├── Navbar.jsx               # Top navigation with dropdown and auth states
│       │   ├── Navbar.css               # Navigation header styles
│       │   ├── ProtectedRoute.jsx       # Route guard redirecting to /login
│       │   ├── DashboardLayout.jsx      # Authenticated shell (Sidebar + Topbar + Content)
│       │   ├── DashboardSidebar.jsx     # Side drawer navigation menu
│       │   └── DashboardTopbar.jsx      # Top header with user profile & logout
│       ├── context/
│       │   └── AuthContext.jsx          # Context provider for JWT, user state & logout
│       ├── pages/                       # Screen views and page-level logic
│       │   ├── Home.jsx & Home.css      # Landing page with hero & tool highlights
│       │   ├── Careers.jsx & Careers.css # 8-role career catalog with search & filters
│       │   ├── CareerDetails.jsx & .css # Detailed breakdown of responsibilities & roadmap
│       │   ├── Login.jsx                # User login form
│       │   ├── Register.jsx             # User registration form
│       │   ├── Auth.css                 # Login / Register split styles
│       │   ├── Dashboard.jsx & .css     # User command center with metrics & activity
│       │   ├── Profile.jsx & Profile.css # User career profile view & edit form
│       │   ├── JobAnalyzer.jsx & .css   # Job description keyword & gap analyzer
│       │   ├── CVGenerator.jsx & .css   # 7-template CV builder with TipTap & jsPDF
│       │   ├── ResumeAnalyzer.jsx & .css# Rule-based ATS resume scorer with file upload
│       │   ├── InterviewPreparation.jsx # Question practice & session manager
│       │   ├── InterviewPreparation.css # Interview UI styles
│       │   ├── SkillGap.jsx & SkillGap.css # Self-assessment skill selector (8 careers)
│       │   ├── Roadmap.jsx & Roadmap.css # Dynamic learning roadmap & progress tracker
│       │   └── JobApplicationTracker.jsx # Full CRUD application tracker with note parser
│       │   └── JobApplicationTracker.css
│       ├── services/                    # Client-side API and business logic services
│       │   ├── authService.js           # Axios instance, registerUser, loginUser, getCurrentUser
│       │   ├── profileService.js        # getProfile, updateProfile
│       │   ├── jobAnalyzerService.js    # Client-side regex & keyword classification engine
│       │   ├── roadmapService.js        # Skill-to-resource & practical project mappings
│       │   ├── jobApplicationService.js # CRUD endpoints for /api/job-applications
│       │   ├── resumeService.js         # Multipart /api/resume/analyze client call
│       │   └── interviewService.js      # Session, question, answer & progress endpoints
│       └── styles/                      # Layout-specific stylesheet modules
│           ├── DashboardLayout.css
│           ├── DashboardSidebar.css
│           └── DashboardTopbar.css
└── server/                              # Backend Application (Node.js + Express)
    ├── .env                             # Backend database credentials & JWT secrets
    ├── .gitignore                       # Ignored build & node artifacts
    ├── package.json                     # Backend dependencies & npm scripts
    ├── server.js                        # Express server entry point, CORS, routes
    ├── config/
    │   └── db.js                        # PostgreSQL connection pool (pg.Pool)
    ├── middleware/
    │   ├── authMiddleware.js            # JWT Bearer token validator ('protect')
    │   └── uploadMiddleware.js          # Multer memory storage & magic byte validation
    ├── controllers/
    │   ├── userController.js            # Register, login, and getCurrentUser logic
    │   ├── profileController.js         # User profile retrieval and upsert logic
    │   ├── jobApplicationController.js  # Job application CRUD operations
    │   ├── resumeController.js          # Resume text parsing & ATS analysis controller
    │   └── interviewController.js       # Questions, sessions, answers & progress logic
    ├── routes/
    │   ├── userRoutes.js                # /api/users endpoints
    │   ├── profileRoutes.js             # /api/profile endpoints
    │   ├── jobApplicationRoutes.js      # /api/job-applications endpoints
    │   ├── resumeRoutes.js              # /api/resume endpoints
    │   └── interviewRoutes.js           # /api/interviews endpoints
    ├── services/
    │   ├── resumeParser.js              # PDF & DOCX buffer extraction (mammoth, pdf-parse)
    │   └── atsAnalyzer.js               # Keyword, structure, achievement & score calculator
    └── databases/
        └── interview_preparation.sql    # Database schema file (currently 0-byte empty file)
```

### 2.1 Environment Variable Configuration Names
*(Secret values are strictly omitted per audit rules)*
- **Frontend (`careercraft/.env`):**
  - `VITE_API_URL` (Points to `http://localhost:4000/api`)
- **Backend (`server/.env`):**
  - `PORT` (Configured server port, default `4000`)
  - `DB_HOST` (PostgreSQL host address)
  - `DB_PORT` (PostgreSQL connection port)
  - `DB_NAME` (PostgreSQL database name)
  - `DB_USER` (Database username)
  - `DB_PASSWORD` (Database user password)
  - `JWT_SECRET` (HMAC key used to sign and verify JWT authentication tokens)

---

## 3. ALL PAGES AND THEIR CURRENT STATUS

Every page in the application was inspected across routing, rendering, button actions, data connections, error handling, and component architecture.

### Page 1: Home (`/`)
- **File:** `careercraft/src/pages/Home.jsx` (Stylesheet: `Home.css`)
- **Working Status:** **Working**
- **Authentication Required:** No (Public layout)
- **Functionality Tested:**
  - Hero CTA buttons: "Get Started" routes to `/register`; "Explore Careers" routes to `/careers`.
  - Feature cards: Correctly link to `/careers`, `/skill-gap`, `/job-analyzer`, `/roadmap`, and `/cv-generator`.
  - Category cards: Correctly route to `/careers`.
  - Footer links: Correctly route to pages and anchor `#how-it-works`.
- **Identified Issues:**
  - None functionally broken. Missing links to ATS Resume Analyzer and Interview Preparation in the hero/featured tools section.

### Page 2: Explore Careers (`/careers`)
- **File:** `careercraft/src/pages/Careers.jsx` (Stylesheet: `Careers.css`)
- **Working Status:** **Working**
- **Authentication Required:** No (Public layout)
- **Functionality Tested:**
  - Search input filters 8 career cards dynamically across title, category, description, and skills.
  - Category filter buttons ("All Careers", "Technology", "Design", "Business", "Education") filter cards accurately.
  - "Explore this career" button routes to `/careers/:id`.
  - Reset button ("Clear search and filters") resets search query and category.
- **Identified Issues:**
  - Data is statically hardcoded in `Careers.jsx` rather than retrieved from a backend database API.

### Page 3: Career Details (`/careers/:id`)
- **File:** `careercraft/src/pages/CareerDetails.jsx` (Stylesheet: `CareerDetails.css`)
- **Working Status:** **Partially Working (Navigation Mismatch Bugs)**
- **Authentication Required:** No (Public layout)
- **Functionality Tested:**
  - Loads career details dynamically by route param `:id` (1 through 8).
  - Displays "Career not found" with back button if an invalid ID is provided.
  - Responsibilities, skills tags, tools tags, and 5-step learning roadmap render cleanly.
- **Identified Issues:**
  - **Mismatched Link 1:** Graphic Designer (id: 4) has `skillGapKey: "uiux"`. Clicking "Check my skills" navigates to `/skill-gap?career=uiux` (UI/UX Designer) instead of `career=graphic`.
  - **Mismatched Link 2:** Technical Trainer (id: 8) has `skillGapKey: "education"`. Clicking "Check my skills" navigates to `/skill-gap?career=education` (Teacher) instead of `career=technicalTraining`.
  - **Static Roadmap:** The 5-step roadmap displayed is static text and cannot be transferred to the dynamic `/roadmap` page.

### Page 4: Login (`/login`)
- **File:** `careercraft/src/pages/Login.jsx` (Stylesheet: `Auth.css`)
- **Working Status:** **Working (Minor UX Redirection Flaw)**
- **Authentication Required:** No (Public layout)
- **Functionality Tested:**
  - Submits email and password to `POST /api/users/login`.
  - Stores JWT token in `sessionStorage` under `careerCraftToken`.
  - Updates `AuthContext` state.
  - Displays backend validation error messages upon failure.
- **Identified Issues:**
  - When accessing `/login` directly from the navbar, `location.state?.from` is undefined, causing the page to redirect to `/` (Home) instead of `/dashboard`.

### Page 5: Register (`/register`)
- **File:** `careercraft/src/pages/Register.jsx` (Stylesheet: `Auth.css`)
- **Working Status:** **Working**
- **Authentication Required:** No (Public layout)
- **Functionality Tested:**
  - Validates minimum password length (>= 8 characters) on client side.
  - Validates password confirmation match before network dispatch.
  - Dispatches `POST /api/users/register`.
  - Navigates to `/login` with success banner upon completion.
- **Identified Issues:**
  - Registration does not return a token or auto-login the user; user must manually log in.

### Page 6: Dashboard (`/dashboard`)
- **File:** `careercraft/src/pages/Dashboard.jsx` (Stylesheet: `Dashboard.css`)
- **Working Status:** **Working (Incomplete Tool List)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Fetches profile via `GET /api/profile` to compute profile completion percentage and display career goal.
  - Computes self-assessed skill coverage by reading `localStorage` based on `profile.career_goal`.
  - Reads recent activities from `localStorage` (`careerCraftRecentActivity`).
  - Allows removing individual activity items.
  - Dynamic "Recommended Next Step" banner updates based on user progress.
- **Identified Issues:**
  - **Missing Core Tools:** The "Your Career Workspace" 6-card grid includes Skill Gap, Job Analyzer, Roadmap, Tracker, CV Builder, and Profile. **ATS Resume Analyzer** (`/resume-analyzer`) and **Interview Preparation** (`/interview-preparation`) are completely missing from the dashboard.
  - Activity feed and skill coverage are stored exclusively in browser `localStorage`, causing them to disappear on other devices or incognito sessions.

### Page 7: Career Profile (`/profile`)
- **File:** `careercraft/src/pages/Profile.jsx` (Stylesheet: `Profile.css`)
- **Working Status:** **Working (Backend Field Clearing Limitation)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Loads profile data via `GET /api/profile`.
  - Form fields: `education_level`, `field_of_study`, `career_goal`, `experience_level`, `location`, `bio`.
  - Saves profile updates via `PUT /api/profile`.
- **Identified Issues:**
  - **No Skills Field:** The profile does not store or allow editing skills.
  - **Field Clearing Bug:** In `server/controllers/profileController.js` (line 111), submitting an empty string `""` to clear an optional field (e.g., `bio` or `location`) causes the backend to reject with HTTP 400 (`"<field> cannot be empty"`).

### Page 8: Job Analyzer (`/job-analyzer`)
- **File:** `careercraft/src/pages/JobAnalyzer.jsx` (Stylesheet: `JobAnalyzer.css`)
- **Working Status:** **Working (UI Label Contradiction)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Regex-based skill classification (Required, Preferred, Unspecified) via `jobAnalyzerService.js`.
  - Reads user's saved skills across all 8 career keys from `localStorage`.
  - Categorizes skills into Matched Skills and Skills to Learn.
  - "Generate Roadmap →" button packages missing skills and navigates to `/roadmap`.
  - "Save to Tracker" button calls `POST /api/job-applications` with formatted notes.
- **Identified Issues:**
  - Company input is labeled `Company (optional)`, but submitting "Save to Tracker" without a company produces a blocking error: `"Please enter the company name before saving this job."`
  - There is no direct button or link to open Skill Gap Analyzer to update current skills.

### Page 9: CV Builder (`/cv-generator`)
- **File:** `careercraft/src/pages/CVGenerator.jsx` (Stylesheet: `CVGenerator.css`)
- **Working Status:** **Working (Isolated from Other Tools)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Rich text editing powered by TipTap with formatting controls (Bold, Italic, Bullets, Numbers, H3, Paragraph).
  - Switches between 7 layout templates and 7 color themes dynamically.
  - Live document preview updates in real time.
  - Multi-page PDF export via `jsPDF` (`downloadPDF()`).
  - Auto-saves draft in `localStorage` under `careerCraftCVDraft_<userId>`.
- **Identified Issues:**
  - **Completely Disconnected from ATS Resume Analyzer:** There is no button or workflow to test the built CV in ATS Resume Analyzer.
  - Does not pull saved skills from Skill Gap Analyzer or Profile into the Skills field.
  - Progress steps (01, 02, 03) at top of page are static non-interactive indicators.

### Page 10: ATS Resume Analyzer (`/resume-analyzer`)
- **File:** `careercraft/src/pages/ResumeAnalyzer.jsx` (Stylesheet: `ResumeAnalyzer.css`)
- **Working Status:** **Working (Isolated Engine)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Uploads PDF or DOCX file (up to 5 MB) along with job description (50–15,000 characters).
  - Calls `POST /api/resume/analyze` with `multipart/form-data`.
  - Backend extracts text using `pdf-parse` or `mammoth`.
  - Rule-based ATS analysis checks keyword match, document structure, action verbs, and quantified achievements.
  - Renders score breakdown, matched/missing skills, strengths, and suggestions.
- **Identified Issues:**
  - Analysis results are not persisted; refreshing the page clears the report.
  - Missing skills cannot be sent to Career Roadmap or saved to Profile.
  - Job descriptions analyzed here cannot be sent to Job Application Tracker.
  - Case-sensitive import in `server/controllers/resumeController.js` (`resumeparser` vs `resumeParser.js`) is a Linux deployment hazard.

### Page 11: Interview Preparation (`/interview-preparation`)
- **File:** `careercraft/src/pages/InterviewPreparation.jsx` (Stylesheet: `InterviewPreparation.css`)
- **Working Status:** **Partially Working (Severe Content & Routing Limitations)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Fetches progress statistics (`GET /api/interviews/progress`) and session history (`GET /api/interviews/sessions`).
  - Interactive session execution: submits answers, saves to database (`POST /api/interviews/sessions/:id/answers`), renders rule-based feedback, suggested answers, and explanations.
  - Completes session via `PATCH /api/interviews/sessions/:id/complete`.
- **Identified Issues:**
  - **Hardcoded Single Role:** Setup modal dropdown has only one option: `"React Developer"`.
  - **404 Route Crash:** Database has 0 questions for `React Developer` + `HR` + `Advanced`. Selecting this combination crashes with HTTP 404.
  - **Question Scarcity:** Database has only 1 question for `HR` + `Intermediate`.
  - **Dead Session History UI:** Past session cards are not clickable; users cannot view past answers or feedback.
  - **Placeholder Cards:** 5 of 7 workspace cards are marked "Coming Soon" with no interactivity.
  - Empty schema file `server/databases/interview_preparation.sql` (0 bytes).

### Page 12: Skill Gap Analyzer (`/skill-gap`)
- **File:** `careercraft/src/pages/SkillGap.jsx` (Stylesheet: `SkillGap.css`)
- **Working Status:** **Working (Client Storage Only)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Supports 8 career categories with tailored skill checklists.
  - Checkboxes calculate match count, missing skills, and coverage percentage.
  - Saves selections under `careerCraftSkills_<careerKey>` in `localStorage`.
  - Link to `/job-analyzer` at page bottom.
- **Identified Issues:**
  - No button to send missing skills directly to Career Roadmap.
  - Selections are stored only in `localStorage` and not synced to the backend database.

### Page 13: Career Roadmap (`/roadmap`)
- **File:** `careercraft/src/pages/Roadmap.jsx` (Stylesheet: `Roadmap.css`)
- **Working Status:** **Working (Session Dependent)**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Reads missing skills from `location.state` or `sessionStorage` (`careerCraftRoadmap`).
  - Renders action items, practice projects, and official learning resource links.
  - Checkbox toggles save completion state in `localStorage`.
  - "Reset Progress" resets completion status.
- **Identified Issues:**
  - If visited directly without first analyzing a job in Job Analyzer, it displays an empty state. Skill Gap Analyzer cannot generate a roadmap.
  - No backend database persistence.

### Page 14: Job Application Tracker (`/job-applications`)
- **File:** `careercraft/src/pages/JobApplicationTracker.jsx` (Stylesheet: `JobApplicationTracker.css`)
- **Working Status:** **Fully Working**
- **Authentication Required:** Yes (Protected layout)
- **Functionality Tested:**
  - Full CRUD operations via `/api/job-applications`.
  - Status transitions (Saved, Applied, Interview, Offer, Rejected, Withdrawn).
  - Metric summary cards (Total, Applied, Interviews, Offers).
  - Expandable structured analysis parser for notes saved from Job Analyzer.
- **Identified Issues:**
  - Applications in "Interview" status do not connect to Interview Preparation.
  - No check for duplicate job application entries.

---

## 4. UI/UX DESIGN AUDIT

### 4.1 Overall Visual Language & Theme
- **Primary Color Palette:**
  - Primary Navy: `#102a43`
  - Accent / Primary Teal: `#00bfa6` (buttons, active pills, icons)
  - Background Light Blue-Gray: `#f0f7fa`
  - Secondary Pale Teal: `#d6fff5`
  - Body Text Slate: `#486581`
  - Border Gray: `#d5e2ea`
- **Typography:** Inter (weights 400, 500, 600, 700, 800) loaded via Google Fonts. High legibility and clean rendering.
- **Visual Feel:** Clean, professional corporate/educational tone. Soft shadows (`0 4px 12px rgba(16,42,67,0.06)`), 8px to 12px border radiuses, ample whitespace.

### 4.2 Inconsistencies & Visual Defects Across Breakpoints

| Page / Component | Device Breakpoint | Visual Issue Observed | Cause & Recommended Design Adjustment |
|---|---|---|---|
| **CV Builder (`CVGenerator.jsx`)** | Desktop (>1200px) | Split workspace has very dense left editor and right preview; forms require extensive scrolling. | Use a tabbed interface or sticky preview toggle to allow full-width focus when drafting. |
| **CV Builder (`CVGenerator.jsx`)** | Mobile (<768px) | Template thumbnail carousel wraps into an excessively long vertical list of 7 large preview boxes. | Convert template selection into a horizontal swipe carousel or collapsed select dropdown on mobile. |
| **Interview Preparation** | Desktop & Tablet | 5 "Coming Soon" cards occupy equal visual prominence with the 2 working tools. | Grey out, badge clearly, or collapse planned features into a secondary "Roadmap" section to avoid user frustration. |
| **Interview Preparation** | Mobile (<480px) | Question card padding and large font sizes compress the answer textarea into a tiny viewport. | Reduce card padding from 28px to 16px and allow the textarea to expand dynamically. |
| **Dashboard** | Desktop (>1024px) | Tools grid has 6 cards arranged in 3 columns, leaving tools 7 (ATS Analyzer) and 8 (Interview Prep) missing. | Expand grid to 8 cards (2 rows of 4 or 4 rows of 2) for complete ecosystem discovery. |
| **Job Analyzer** | Tablet & Mobile | Match summary cards (Skills Found, Matched, Skill Gaps) stack awkwardly with unequal height. | Enforce equal height using flex/grid alignment and consistent text truncation. |
| **Skill Gap Analyzer** | Mobile (<640px) | Career selection buttons (8 items) take up several screens of scrolling before the user reaches the actual skill checkboxes. | Use a compact horizontal scroll bar or mobile `<select>` dropdown for target career selection. |
| **Navbar (`Navbar.jsx`)** | Mobile (<768px) | Services dropdown menu inside the hamburger drawer has double chevrons and redundant padding. | Align dropdown indentation and ensure clicking any service link auto-closes the mobile drawer. |

---

## 5. TOOL FUNCTIONALITY AUDIT

### Comprehensive Feature Matrix

| Feature Dimension | Job Analyzer | CV Builder | ATS Resume Analyzer | Interview Preparation | Skill Gap Analyzer | Career Roadmap | Job Application Tracker |
|---|---|---|---|---|---|---|---|
| **Input Type** | Textarea + Text inputs | Form inputs + TipTap Rich Text | File upload (.pdf, .docx) + Job description | Select dropdowns + Answer textarea | Checkboxes across 8 roles | Session state / location state | Modal form (text, dates, select) |
| **Processing Engine** | Client regex & keyword matcher | Client TipTap HTML parser & jsPDF | Backend `pdf-parse` / `mammoth` + ATS rule evaluator | Backend PostgreSQL queries & length evaluation | Client array filtering & percentage math | Client mapping against project library | Express controller + PostgreSQL CRUD |
| **Input Validation** | Min length 3 chars | Text limits (40–1500 chars) | File MIME + Magic byte + Section detector + Source code blocker | Role, type, diff checks + Answer max 10k chars | Role validation | Array check on incoming skills | String lengths, date format YYYY-MM-DD |
| **Data Persistence** | `localStorage` (activity) | `localStorage` (drafts) | In-memory only (None) | PostgreSQL (`interview_sessions`, `answers`) | `localStorage` (`careerCraftSkills_*`) | `sessionStorage` (data) + `localStorage` (checks) | PostgreSQL (`job_applications`) |
| **Outgoing Connections** | Tracker (API), Roadmap (State) | Local PDF download only | None | None | Job Analyzer (Link only) | None | None |

---

## 6. FRONTEND & BACKEND CONNECTIONS

The following master trace table maps every user interface screen to its client service, network endpoint, backend routing handler, controller function, and PostgreSQL storage table.

| Frontend Page | Service Used | API Endpoint | HTTP Method | Backend Route File | Controller Function | Database Table | Connection Status |
|---|---|---|---|---|---|---|---|
| **Register** | `authService.js` | `/api/users/register` | `POST` | `routes/userRoutes.js` | `registerUser` | `users` | **Fully Connected** |
| **Login** | `authService.js` | `/api/users/login` | `POST` | `routes/userRoutes.js` | `loginUser` | `users` | **Fully Connected** |
| **Navbar / Guard** | `authService.js` | `/api/users/me` | `GET` | `routes/userRoutes.js` | `getCurrentUser` | `users` | **Fully Connected** |
| **Career Profile** | `profileService.js` | `/api/profile` | `GET` | `routes/profileRoutes.js` | `getProfile` | `user_profiles` | **Fully Connected** |
| **Career Profile** | `profileService.js` | `/api/profile` | `PUT` | `routes/profileRoutes.js` | `saveProfile` | `user_profiles` | **Partially Connected (Clearing fields fails)** |
| **Dashboard** | `profileService.js` | `/api/profile` | `GET` | `routes/profileRoutes.js` | `getProfile` | `user_profiles` | **Fully Connected** |
| **Job Analyzer** | `jobApplicationService.js` | `/api/job-applications` | `POST` | `routes/jobApplicationRoutes.js` | `createApplication` | `job_applications` | **Fully Connected (When company provided)** |
| **Job Analyzer** | `jobAnalyzerService.js` | *None (Client)* | N/A | N/A | N/A | N/A | **Client Only** |
| **CV Builder** | `profileService.js` | `/api/profile` | `GET` | `routes/profileRoutes.js` | `getProfile` | `user_profiles` | **Fully Connected (Autofill)** |
| **CV Builder** | *None (TipTap/jsPDF)* | *None (Client)* | N/A | N/A | N/A | N/A | **Client Only** |
| **ATS Resume Analyzer** | `resumeService.js` | `/api/resume/analyze` | `POST` | `routes/resumeRoutes.js` | `analyzeResume` | *None (In-memory)* | **Fully Connected** |
| **Interview Preparation** | `interviewService.js` | `/api/interviews/progress` | `GET` | `routes/interviewRoutes.js` | `getProgress` | `interview_sessions` | **Fully Connected** |
| **Interview Preparation** | `interviewService.js` | `/api/interviews/sessions` | `GET` | `routes/interviewRoutes.js` | `getSessions` | `interview_sessions` | **Fully Connected** |
| **Interview Preparation** | `interviewService.js` | `/api/interviews/sessions` | `POST` | `routes/interviewRoutes.js` | `createSession` | `interview_sessions`, `interview_questions` | **Partially Connected (404 on HR Advanced)** |
| **Interview Preparation** | `interviewService.js` | `/api/interviews/sessions/:id/answers`| `POST` | `routes/interviewRoutes.js` | `saveAnswer` | `interview_answers`, `interview_sessions` | **Fully Connected** |
| **Interview Preparation** | `interviewService.js` | `/api/interviews/sessions/:id/complete`| `PATCH`| `routes/interviewRoutes.js`| `completeSession` | `interview_sessions` | **Fully Connected** |
| **Interview Preparation** | `interviewService.js` | `/api/interviews/sessions/:id` | `GET` | `routes/interviewRoutes.js` | `getSessionById` | `interview_sessions`, `interview_answers` | **Broken Connection (Never called by frontend)** |
| **Job Application Tracker** | `jobApplicationService.js` | `/api/job-applications` | `GET` | `routes/jobApplicationRoutes.js` | `getApplications` | `job_applications` | **Fully Connected** |
| **Job Application Tracker** | `jobApplicationService.js` | `/api/job-applications` | `POST` | `routes/jobApplicationRoutes.js` | `createApplication` | `job_applications` | **Fully Connected** |
| **Job Application Tracker** | `jobApplicationService.js` | `/api/job-applications/:id` | `PUT` | `routes/jobApplicationRoutes.js` | `updateApplication` | `job_applications` | **Fully Connected** |
| **Job Application Tracker** | `jobApplicationService.js` | `/api/job-applications/:id` | `DELETE`| `routes/jobApplicationRoutes.js`| `deleteApplication` | `job_applications` | **Fully Connected** |
| **Skill Gap Analyzer** | *None (localStorage)* | *None (Client)* | N/A | N/A | N/A | N/A | **Client Only** |
| **Career Roadmap** | `roadmapService.js` | *None (Client)* | N/A | N/A | N/A | N/A | **Client Only** |

---

## 7. PAGE-TO-PAGE WORKFLOW CONNECTIONS

| Workflow Connection | Connection Status | Exact Data Mechanism | Current Limitation / Breakpoint |
|---|---|---|---|
| **Dashboard → All Tools** | **Partially Connected** | React Router `<Link>` components | Missing navigation cards for ATS Resume Analyzer and Interview Preparation. |
| **Profile → Dashboard** | **Fully Connected** | `GET /api/profile` API call on Dashboard mount | Dashboard accurately reflects profile's `career_goal` and completion percentage. |
| **Profile → CV Builder** | **Partially Connected** | `getProfile()` call on CV Builder mount | Autofills name, email, location, target title, bio, education. **Does not autofill skills**. |
| **Job Analyzer → Skill Gap Analyzer** | **Partially Connected (One-Way)** | Browser `localStorage` (`careerCraftSkills_*`) | Job Analyzer reads skills saved by Skill Gap, but has **no button or link** to navigate to Skill Gap, nor does it pass detected job skills back. |
| **Job Analyzer → Career Roadmap** | **Fully Connected** | `sessionStorage` (`careerCraftRoadmap`) + Router State | Transmits `missingSkills`, `jobTitle`, `company`. Roadmap successfully renders tailored resources. |
| **Job Analyzer → Job Application Tracker** | **Connected (With validation issue)** | `POST /api/job-applications` | Transmits job title, company, and full structured notes. Form breaks if optional company is empty. |
| **Skill Gap Analyzer → Career Roadmap** | **Not Connected** | None | Skill Gap identifies missing skills but has **no button or action** to generate a roadmap. |
| **CV Builder → ATS Resume Analyzer** | **Not Connected** | None | No button or export pipeline to send generated CV to ATS Analyzer. Manual download/upload required. |
| **ATS Resume Analyzer → CV Builder** | **Not Connected** | None | Identified missing sections and skills cannot be sent back to CV Builder to fix. |
| **ATS Resume Analyzer → Job Analyzer** | **Not Connected** | None | Job descriptions pasted in ATS Analyzer cannot be shared with Job Analyzer or Tracker. |
| **Career Details → Skill Gap Analyzer** | **Partially Connected (Buggy)** | Query param `?career=<skillGapKey>` | Graphic Designer points to `uiux` instead of `graphic`. Technical Trainer points to `education` instead of `technicalTraining`. |
| **Career Details → Interview Preparation** | **Not Connected** | None | No button or link to launch an interview practice session for that career. |
| **Job Application Tracker → Interview Prep** | **Not Connected** | None | Applications marked "Interview" with interview dates cannot launch an interview session. |

---

## 8. DATABASE AUDIT

### 8.1 Schema Overview (PostgreSQL)

```mermaid
erDiagram
    users ||--o| user_profiles : "has one"
    users ||--o{ job_applications : "tracks many"
    users ||--o{ interview_sessions : "attends many"
    interview_sessions ||--o{ interview_answers : "contains many"
    interview_questions ||--o{ interview_answers : "referenced by"

    users {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        timestamptz created_at
        timestamptz updated_at
    }

    user_profiles {
        bigint id PK
        bigint user_id FK, UK
        varchar education_level
        varchar field_of_study
        varchar career_goal
        varchar experience_level
        varchar location
        text bio
        timestamptz created_at
        timestamptz updated_at
    }

    job_applications {
        bigint id PK
        bigint user_id FK
        varchar company_name
        varchar job_title
        text job_url
        date application_date
        varchar status
        date interview_date
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    interview_questions {
        bigint id PK
        varchar job_role
        varchar interview_type
        varchar difficulty
        text question
        text suggested_answer
        text explanation
        boolean is_active
        timestamptz created_at
    }

    interview_sessions {
        bigint id PK
        bigint user_id FK
        varchar job_role
        varchar interview_type
        varchar difficulty
        integer total_questions
        integer completed_questions
        varchar status
        timestamptz created_at
        timestamptz completed_at
    }

    interview_answers {
        bigint id PK
        bigint session_id FK
        bigint question_id FK
        text user_answer
        text feedback
        integer score
        timestamptz created_at
        timestamptz updated_at
    }
```

### 8.2 Database Findings & Issues
1. **No Skills Storage in Schema:** Neither `users` nor `user_profiles` contains a column for skills (e.g., `skills text[]` or `skills jsonb`). All user skills exist only on client devices.
2. **Missing Roadmap Table:** Roadmaps and step completion are not stored in PostgreSQL.
3. **Empty Schema Backup File:** `server/databases/interview_preparation.sql` is completely empty (0 bytes). If PostgreSQL is rebuilt, the database tables cannot be restored from repository files.
4. **Question Deficiency in `interview_questions`:**
   - Total rows: 12.
   - Job roles: "React Developer" only (12 rows).
   - Technical: Beginner (3), Intermediate (3), Advanced (3).
   - HR: Beginner (2), Intermediate (1), Advanced (0).
   - Result: Selecting HR + Advanced causes a 404 crash.
5. **No Database-Level Duplicate Check on Applications:** `job_applications` has no composite unique index on `(user_id, company_name, job_title)`. Resubmitting a job from Job Analyzer creates duplicate rows.

---

## 9. AUTHENTICATION & SECURITY AUDIT

### 9.1 Security Assessment

| Security Aspect | Implementation | Audit Finding & Risk Level |
|---|---|---|
| **Password Hashing** | `bcrypt.hash(password, 12)` | **Secure:** Industry standard salt rounds (12). |
| **JWT Creation** | `jwt.sign({ id, email }, secret, { expiresIn: '1h' })` | **Secure:** Validates identity and limits token lifetime. |
| **Token Storage** | `sessionStorage.setItem("careerCraftToken", token)` | **Moderate Risk:** Immune to tab-persistence, but XSS vulnerable. Disappears on tab close. |
| **Route Protection** | `authMiddleware.js` (`protect`) | **Secure:** Validates `Bearer <token>` and attaches `req.user`. |
| **User Data Isolation** | SQL queries enforce `WHERE user_id = $1` using `req.user.id` | **Secure:** Users cannot view or modify others' applications, profiles, or sessions. |
| **User Listing Endpoint** | `GET /api/users` in `server/routes/userRoutes.js` | **CRITICAL DATA LEAK:** Unprotected endpoint exposes all registered user IDs, full names, emails, and join dates to anyone without a token. |
| **Token Expiry Handling** | No Axios interceptor for 401 responses | **Moderate UX/Security Flaw:** When the 1-hour token expires, the app shows confusing error banners rather than cleanly logging out and redirecting to `/login`. |
| **CORS Policy** | Pinned to `http://localhost:5173` | **Secure for Dev:** Blocks cross-origin browser requests outside localhost Vite. |

---

## 10. CODE QUALITY & TECHNICAL AUDIT

### 10.1 Code Quality Findings
1. **Case-Sensitive Import Hazard:**
   - **File:** `server/controllers/resumeController.js` (line 2).
   - **Code:** `require("../services/resumeparser")`
   - **Disk Name:** `server/services/resumeParser.js`
   - **Risk:** Resolves on Windows NTFS, but crashes with `MODULE_NOT_FOUND` on Linux servers or Docker containers.
2. **Dead / Unused Controller Logic:**
   - **File:** `server/controllers/interviewController.js` (`getSessionById` on lines 267–328).
   - **Status:** Fully written and unit-testable, but never invoked by the frontend UI.
3. **Redundant Dual Storage:**
   - **File:** `careercraft/src/pages/JobAnalyzer.jsx` (lines 316–322).
   - **Status:** Saves roadmap data to both `sessionStorage` (`careerCraftRoadmap`) and React Router `navigate("/roadmap", { state: roadmapData })`.
4. **Hardcoded Inline Data vs API:**
   - `Careers.jsx` and `CareerDetails.jsx` hardcode 8 careers and roadmaps directly into React components.
   - `jobAnalyzerService.js` hardcodes a 70+ item skill library into client code.
   - `roadmapService.js` hardcodes project and resource URL dictionaries into client code.

---

## 11. BROKEN FEATURES AND ERRORS

### Issue 1: Interview Preparation HR Advanced 404 Crash
- **Location:** `server/controllers/interviewController.js` (lines 170–195), database table `interview_questions`.
- **Current Behavior:** Choosing "HR" and "Advanced" in the setup modal returns HTTP 404: `"No interview questions found for these filters"`.
- **Expected Behavior:** Should return available questions, fall back gracefully, or prevent selecting unsupported filter combinations.
- **Priority:** **Critical**
- **Verification Method:** Verified through runtime API testing and SQL inspection.

### Issue 2: Public User Data Enumeration Leak
- **Location:** `server/routes/userRoutes.js` (lines 7–28).
- **Current Behavior:** Anonymous `GET http://localhost:4000/api/users` returns all user IDs, names, and emails.
- **Expected Behavior:** Route must be protected with `protect` middleware or restricted to admin users.
- **Priority:** **Critical**
- **Verification Method:** Verified through runtime API testing.

### Issue 3: Career Details Incorrect Skill Gap Redirections
- **Location:** `careercraft/src/pages/CareerDetails.jsx` (lines 108 & 240).
- **Current Behavior:** Graphic Designer redirects to `career=uiux`; Technical Trainer redirects to `career=education`.
- **Expected Behavior:** Graphic Designer should route to `career=graphic`; Technical Trainer should route to `career=technicalTraining`.
- **Priority:** **High**
- **Verification Method:** Verified through code inspection and link tracing.

### Issue 4: Job Analyzer Misleading Company Requirement
- **Location:** `careercraft/src/pages/JobAnalyzer.jsx` (line 364 & lines 202–207).
- **Current Behavior:** Company field says `(optional)`, but clicking "Save to Tracker" blocks user with error `"Please enter the company name before saving this job."`
- **Expected Behavior:** Label should indicate required `Company *`, or save logic should allow saving without company name.
- **Priority:** **High**
- **Verification Method:** Verified through code inspection.

### Issue 5: Profile Clearing Blocked by Controller
- **Location:** `server/controllers/profileController.js` (lines 111–116).
- **Current Behavior:** Submitting an empty string `""` to clear an optional profile field returns HTTP 400.
- **Expected Behavior:** Empty string values should be converted to `null` and saved.
- **Priority:** **Medium**
- **Verification Method:** Verified through code inspection.

### Issue 6: Unclickable Past Interview Sessions
- **Location:** `careercraft/src/pages/InterviewPreparation.jsx` (lines 808–842).
- **Current Behavior:** Session cards are inert `div` elements with no click handlers.
- **Expected Behavior:** Clicking a session should open session review showing questions, user answers, and feedback.
- **Priority:** **Medium**
- **Verification Method:** Verified through code inspection.

---

## 12. MISSING FEATURES AND INCOMPLETE WORKFLOWS

1. **CV Builder → ATS Resume Analyzer Integration:** CV Builder has no button or mechanism to pass the generated CV directly to ATS Resume Analyzer.
2. **Missing Core Tools on Dashboard:** Dashboard's workspace grid omits ATS Resume Analyzer and Interview Preparation.
3. **Skill Gap Analyzer → Career Roadmap Connection:** Skill Gap Analyzer shows "Skills to focus on" but has no button to generate a learning roadmap.
4. **Job Application Tracker → Interview Preparation Connection:** Job applications at "Interview" stage cannot launch interview preparation sessions.
5. **Career Details → Interview Preparation Connection:** Careers in the catalog cannot initiate role-specific interview preparation.
6. **No Skills Storage in Profile:** User Profile has no fields or database columns for skills.
7. **Interview Preparation Placeholder Features:** 5 of 7 workspace cards are marked "Coming Soon" with zero functionality.
8. **Interview Preparation Single Role Constraint:** The setup form only permits selecting "React Developer".
9. **No ATS Analysis Result Persistence:** Analysis results in ATS Resume Analyzer vanish on page refresh.

---

## 13. RECOMMENDED UI/UX IMPROVEMENTS

1. **Expand Dashboard Workspace Grid:** Add cards for ATS Resume Analyzer (`/resume-analyzer`) and Interview Preparation (`/interview-preparation`) to the 6-card grid in `Dashboard.jsx`.
2. **Mobile Career Selection in Skill Gap:** Replace the vertical list of 8 large buttons on mobile with a compact horizontal pill carousel or dropdown.
3. **CV Builder Layout Refinement:** Introduce a toggle or full-screen view for the live preview on smaller screens to eliminate horizontal squeezing.
4. **De-emphasize Placeholder Cards:** In `InterviewPreparation.jsx`, visually de-emphasize or collapse the 5 "Coming Soon" cards into a secondary section.
5. **Direct View Links After Saving:** When Job Analyzer saves a job to the tracker, provide a direct link: `"View in Tracker →"`.
6. **Active Hamburger Menu Dismissal:** Ensure selecting any item in `Navbar.jsx` on mobile immediately closes the mobile drawer overlay.

---

## 14. RECOMMENDED FUNCTIONAL IMPROVEMENTS

1. **Database-Backed Skills Profile:** Add a `skills text[]` column to `user_profiles` in PostgreSQL. Sync Skill Gap Analyzer selections to this column so user skills follow the account across devices and autofill the CV Builder and Job Analyzer.
2. **Direct CV-to-ATS Pipeline:** Add an "Analyze with ATS Analyzer" button in `CVGenerator.jsx` that passes CV text directly to `ResumeAnalyzer.jsx` via React Router state or API.
3. **Database-Backed Roadmaps:** Create a `user_roadmaps` table in PostgreSQL to store generated roadmaps and checkbox completion status permanently.
4. **Direct Roadmap Creation from Skill Gap:** In `SkillGap.jsx`, add a "Generate Learning Roadmap" button under "Skills to focus on" that routes to `/roadmap`.
5. **Interview Session Inspection Modal:** Implement a modal in `InterviewPreparation.jsx` that calls `getInterviewSessionById(session.id)` to let users review past answers and suggested solutions.
6. **Expand Interview Question Bank:** Populate `interview_questions` with technical and HR questions for all 8 careers across all difficulties.
7. **Context-Aware Interview Launcher in Tracker:** In `JobApplicationTracker.jsx`, add a "Practice Interview" button on application cards that opens Interview Preparation with that role pre-selected.

---

## 15. PRIORITY-WISE FIX PLAN

```mermaid
flowchart TD
    subgraph P1["Priority 1: Critical Security & Crash Fixes"]
        A1["Secure GET /api/users Endpoint"]
        A2["Fix HR Advanced 404 Crash in Interview Controller"]
        A3["Fix Case-Sensitive Import in resumeController.js"]
        A4["Fix Broken skillGapKey Links in CareerDetails.jsx"]
    end

    subgraph P2["Priority 2: High Usability & Workflow Connections"]
        B1["Add ATS Analyzer & Interview Prep to Dashboard Grid"]
        B2["Fix Job Analyzer Company Field Label & Validation"]
        B3["Allow Clearing Optional Fields in profileController.js"]
        B4["Connect CV Builder to ATS Resume Analyzer"]
        B5["Make Past Interview Sessions Clickable & Viewable"]
    end

    subgraph P3["Priority 3: Medium Architecture & Data Persistence"]
        C1["Add Global Axios 401 Response Interceptor"]
        C2["Add skills Column to user_profiles & Sync with Skill Gap"]
        C3["Connect Skill Gap Analyzer directly to Career Roadmap"]
        C4["Connect Application Tracker to Interview Preparation"]
    end

    subgraph P4["Priority 4: Content & Documentation"]
        D1["Populate interview_preparation.sql Schema Backup"]
        D2["Expand interview_questions Bank for All 8 Careers"]
        D3["Replace or Hide Coming Soon Interview Cards"]
    end

    P1 --> P2
    P2 --> P3
    P3 --> P4
```

### Action Items Summary

#### Priority 1: Critical (Immediate Fixes)
1. **Secure User Listing:** Add `protect` middleware to `router.get("/", protect, ...)` in `server/routes/userRoutes.js`.
2. **Prevent Interview 404 Crash:** Seed HR Intermediate and Advanced questions in `interview_questions`, or adjust `createSession` in `interviewController.js` to fall back gracefully when exact filters yield zero rows.
3. **Fix Linux Import Crash:** In `server/controllers/resumeController.js` (line 2), change `require("../services/resumeparser")` to `require("../services/resumeParser")`.
4. **Correct Skill Gap Links:** In `careercraft/src/pages/CareerDetails.jsx`, change Graphic Designer's `skillGapKey` to `"graphic"` and Technical Trainer's `skillGapKey` to `"technicalTraining"`.

#### Priority 2: High (Core Usability & Navigation)
5. **Complete Dashboard Tool Grid:** Add cards for ATS Resume Analyzer (`/resume-analyzer`) and Interview Preparation (`/interview-preparation`) in `careercraft/src/pages/Dashboard.jsx`.
6. **Harmonize Company Requirement:** In `careercraft/src/pages/JobAnalyzer.jsx`, change the label from `Company (optional)` to `Company *` to match backend validation.
7. **Allow Optional Profile Clearance:** In `server/controllers/profileController.js`, convert empty string values `""` to `null` so users can clear optional profile fields.
8. **Bridge CV Builder and ATS Analyzer:** Add an "Analyze with ATS Analyzer" action in `careercraft/src/pages/CVGenerator.jsx`.
9. **Enable Session History Inspection:** Connect past session cards in `careercraft/src/pages/InterviewPreparation.jsx` to `getInterviewSessionById`.

#### Priority 3: Medium (Ecosystem Integration & Data Persistence)
10. **Add 401 Interceptor:** Implement an Axios response interceptor in `careercraft/src/services/authService.js` to automatically redirect users to `/login` when JWT tokens expire.
11. **Persist User Skills in PostgreSQL:** Add a `skills` column to `user_profiles` and create an endpoint to sync selections between Skill Gap Analyzer, Profile, and CV Builder.
12. **Link Skill Gap to Roadmap:** Add a direct "Generate Learning Roadmap" action in `careercraft/src/pages/SkillGap.jsx`.
13. **Link Tracker to Interview Preparation:** Add an action on interview-stage applications in `JobApplicationTracker.jsx` to launch a practice session for that job role.

#### Priority 4: Low (Content Expansion & Housekeeping)
14. **Restore Database Schema Backup:** Export the live PostgreSQL schema and questions into `server/databases/interview_preparation.sql`.
15. **Expand Question Bank:** Add question rows to `interview_questions` for all 8 careers.
16. **Tidy Interview Preparation UI:** Hide or badge the 5 non-functional placeholder cards in `InterviewPreparation.jsx`.

---

## 16. FINAL VERIFICATION

I explicitly confirm that:
- **Zero project files were modified, edited, renamed, or deleted.** (Only this independent audit report was created).
- **Zero frontend or backend code was written, modified, or refactored.**
- **Zero database tables, columns, constraints, or existing records were modified.**
- **Zero packages or dependencies were installed, updated, or removed.**
- **No styling, HTML markup, or UI components were redesigned.**
- **All tests performed were strictly read-only and non-destructive.**
- **Untested areas (such as destructive data updates or non-existent backend endpoints) have been clearly documented in this report.**

---
*Report compiled and verified for CareerCraft PK.*
