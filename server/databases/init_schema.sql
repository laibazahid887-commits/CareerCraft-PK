-- =============================================================================
-- CareerCraft PK — Complete PostgreSQL Database Initialization Schema
-- Supports: Local PostgreSQL and Neon Cloud Serverless PostgreSQL
-- Idempotent: Can be run multiple times safely without overwriting or deleting data
-- =============================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS users_pkey ON users USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users USING btree (email);

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    education_level VARCHAR(100),
    field_of_study VARCHAR(150),
    career_goal VARCHAR(150),
    experience_level VARCHAR(50),
    location VARCHAR(150),
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_pkey ON user_profiles USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_user_id_key ON user_profiles USING btree (user_id);

-- 3. Job Applications Table
CREATE TABLE IF NOT EXISTS job_applications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    job_title VARCHAR(150) NOT NULL,
    job_url TEXT,
    application_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'Applied',
    interview_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT job_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS job_applications_pkey ON job_applications USING btree (id);
CREATE INDEX IF NOT EXISTS idx_job_applications_user_id ON job_applications USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_user_status ON job_applications USING btree (user_id, status);

-- 4. Interview Sessions Table
CREATE TABLE IF NOT EXISTS interview_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    job_role VARCHAR(120) NOT NULL,
    interview_type VARCHAR(20) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    total_questions INTEGER NOT NULL DEFAULT 0,
    completed_questions INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    completed_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT interview_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS interview_sessions_pkey ON interview_sessions USING btree (id);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions USING btree (user_id, created_at DESC);

-- 5. Interview Questions Table
CREATE TABLE IF NOT EXISTS interview_questions (
    id BIGSERIAL PRIMARY KEY,
    job_role VARCHAR(120) NOT NULL,
    interview_type VARCHAR(20) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    question TEXT NOT NULL,
    suggested_answer TEXT NOT NULL,
    explanation TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    session_id BIGINT,
    CONSTRAINT interview_questions_session_id_fkey FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS interview_questions_pkey ON interview_questions USING btree (id);
CREATE INDEX IF NOT EXISTS idx_interview_questions_filters ON interview_questions USING btree (job_role, interview_type, difficulty) WHERE (is_active = true);

-- 6. Interview Answers Table
CREATE TABLE IF NOT EXISTS interview_answers (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    user_answer TEXT NOT NULL,
    feedback TEXT,
    score INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT interview_answers_session_id_fkey FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
    CONSTRAINT interview_answers_question_id_fkey FOREIGN KEY (question_id) REFERENCES interview_questions(id),
    CONSTRAINT interview_answers_session_id_question_id_key UNIQUE (session_id, question_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS interview_answers_pkey ON interview_answers USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS interview_answers_session_id_question_id_key ON interview_answers USING btree (session_id, question_id);
CREATE INDEX IF NOT EXISTS idx_interview_answers_session ON interview_answers USING btree (session_id);

-- =============================================================================
-- Seed Data: Domain-Specific Interview Questions (Preserved Idempotently)
-- =============================================================================

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Beginner', 
       'What is React?', 
       'React is a JavaScript library used to build user interfaces using reusable components.', 
       'React helps developers create component-based and interactive user interfaces.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is React?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Beginner', 
       'What is a React component?', 
       'A component is a reusable piece of UI that can contain its own structure, logic, and styling.', 
       'Components help divide an application into smaller reusable parts.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is a React component?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Beginner', 
       'What is JSX?', 
       'JSX is a syntax extension that allows developers to write HTML-like markup inside JavaScript.', 
       'JSX makes React UI code easier to read and write.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is JSX?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Intermediate', 
       'What is the difference between props and state?', 
       'Props are passed from a parent component, while state is managed inside a component and can change over time.', 
       'Props allow component communication, while state manages changing data.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is the difference between props and state?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Intermediate', 
       'What is useEffect used for?', 
       'useEffect is a React Hook used to handle side effects such as API calls, subscriptions, and synchronization with external systems.', 
       'It runs after rendering according to its dependency array.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is useEffect used for?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Intermediate', 
       'Why are keys used when rendering lists in React?', 
       'Keys help React identify which list items have changed, been added, or removed.', 
       'Stable keys help React update lists efficiently.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'Why are keys used when rendering lists in React?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Advanced', 
       'What is the Virtual DOM?', 
       'The Virtual DOM is an in-memory representation of the UI that React uses to calculate updates before applying changes to the actual DOM.', 
       'It helps React determine which UI updates are necessary.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is the Virtual DOM?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Advanced', 
       'What is the purpose of React.memo?', 
       'React.memo is a higher-order component that can prevent unnecessary re-renders when a component receives unchanged props.', 
       'It can improve performance when used for components that benefit from memoization.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is the purpose of React.memo?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'Technical', 'Advanced', 
       'What is the difference between useMemo and useCallback?', 
       'useMemo memoizes a calculated value, while useCallback memoizes a function reference.', 
       'Both can help avoid unnecessary recalculations or function recreation.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'What is the difference between useMemo and useCallback?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Beginner', 
       'Tell me about yourself.', 
       'Introduce your education, relevant technical skills, projects, and career interests.', 
       'Keep your introduction relevant to the job and avoid unnecessary personal details.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'Tell me about yourself.' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Beginner', 
       'Why do you want to work as a React Developer?', 
       'Explain your interest in frontend development, building user interfaces, and working with React.', 
       'Connect your interest with the responsibilities of the role.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'Why do you want to work as a React Developer?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Intermediate', 
       'How do you handle a technical problem you cannot solve immediately?', 
       'Explain how you break down the problem, research documentation, test possible solutions, and ask for guidance when needed.', 
       'Interviewers want to understand your problem-solving approach.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'How do you handle a technical problem you cannot solve immediately?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Advanced', 
       'How would you handle a disagreement with a team member about an important technical decision?', 
       'I would listen to their perspective, explain my reasoning, compare the available options, and work toward a decision based on project requirements and team goals.', 
       'This question evaluates communication, conflict resolution, and teamwork.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'How would you handle a disagreement with a team member about an important technical decision?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Advanced', 
       'How do you handle tight deadlines when working on multiple tasks?', 
       'I prioritize tasks based on urgency and impact, break large tasks into smaller steps, communicate potential delays, and maintain quality while meeting deadlines.', 
       'This evaluates time management and prioritization.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'How do you handle tight deadlines when working on multiple tasks?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Advanced', 
       'Tell me about a time you received critical feedback. How did you respond?', 
       'I listen carefully, understand the feedback, identify areas for improvement, and apply the suggestions to my future work.', 
       'This evaluates adaptability and willingness to learn.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'Tell me about a time you received critical feedback. How did you respond?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Advanced', 
       'How would you manage a situation where project requirements change unexpectedly?', 
       'I would clarify the new requirements, assess their impact, discuss priorities with the team, and adjust the implementation plan accordingly.', 
       'This evaluates problem-solving and adaptability.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'How would you manage a situation where project requirements change unexpectedly?' AND job_role = 'React Developer'
);

INSERT INTO interview_questions (job_role, interview_type, difficulty, question, suggested_answer, explanation, is_active, session_id)
SELECT 'React Developer', 'HR', 'Advanced', 
       'Why should we select you over another React developer with similar technical skills?', 
       'I would highlight my problem-solving approach, communication, willingness to learn, responsibility, and ability to collaborate effectively.', 
       'This evaluates self-awareness and professional communication.', 
       true, NULL
WHERE NOT EXISTS (
    SELECT 1 FROM interview_questions WHERE question = 'Why should we select you over another React developer with similar technical skills?' AND job_role = 'React Developer'
);
