-- ============================================================
-- FreshHire — Freshers Job Portal Database Schema (MySQL)
-- ============================================================

DROP DATABASE IF EXISTS freshhire;
CREATE DATABASE freshhire CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE freshhire;

-- ----------- USERS (candidates + employers + admins) -----------
CREATE TABLE users (
  user_id        INT AUTO_INCREMENT PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  phone          VARCHAR(20),
  role           ENUM('candidate','employer','admin') NOT NULL DEFAULT 'candidate',
  is_active      TINYINT(1) DEFAULT 1,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------- CANDIDATE PROFILE -----------
CREATE TABLE candidates (
  candidate_id     INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL UNIQUE,
  dob              DATE,
  gender           ENUM('male','female','other'),
  city             VARCHAR(80),
  state            VARCHAR(80),
  qualification    VARCHAR(120),            -- e.g. B.Tech CSE
  college          VARCHAR(150),
  graduation_year  YEAR,
  cgpa             DECIMAL(4,2),
  resume_url       VARCHAR(255),
  linkedin_url     VARCHAR(255),
  github_url       VARCHAR(255),
  about            TEXT,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ----------- SKILLS -----------
CREATE TABLE skills (
  skill_id   INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE candidate_skills (
  candidate_id INT NOT NULL,
  skill_id     INT NOT NULL,
  PRIMARY KEY (candidate_id, skill_id),
  FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id)     REFERENCES skills(skill_id)         ON DELETE CASCADE
);

-- ----------- COMPANIES -----------
CREATE TABLE companies (
  company_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,                -- employer who owns it
  name         VARCHAR(150) NOT NULL,
  website      VARCHAR(200),
  industry     VARCHAR(100),
  size         VARCHAR(50),                 -- 1-10, 11-50 ...
  logo_url     VARCHAR(255),
  about        TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ----------- JOB CATEGORIES -----------
CREATE TABLE categories (
  category_id   INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(80) NOT NULL UNIQUE,
  icon          VARCHAR(10)
);

-- ----------- JOBS -----------
CREATE TABLE jobs (
  job_id          INT AUTO_INCREMENT PRIMARY KEY,
  company_id      INT NOT NULL,
  category_id     INT,
  title           VARCHAR(150) NOT NULL,
  description     TEXT NOT NULL,
  job_type        ENUM('Full-time','Internship','Part-time','Contract') NOT NULL,
  location        VARCHAR(100),
  is_remote       TINYINT(1) DEFAULT 0,
  salary_min      DECIMAL(10,2),
  salary_max      DECIMAL(10,2),
  salary_period   ENUM('month','year') DEFAULT 'year',
  experience_min  INT DEFAULT 0,            -- in years, 0 for freshers
  experience_max  INT DEFAULT 1,
  vacancies       INT DEFAULT 1,
  posted_on       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deadline        DATE,
  status          ENUM('open','closed','draft') DEFAULT 'open',
  FOREIGN KEY (company_id)  REFERENCES companies(company_id)  ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL
);

-- ----------- JOB SKILLS -----------
CREATE TABLE job_skills (
  job_id   INT NOT NULL,
  skill_id INT NOT NULL,
  PRIMARY KEY (job_id, skill_id),
  FOREIGN KEY (job_id)   REFERENCES jobs(job_id)   ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- ----------- APPLICATIONS -----------
CREATE TABLE applications (
  application_id INT AUTO_INCREMENT PRIMARY KEY,
  job_id         INT NOT NULL,
  candidate_id   INT NOT NULL,
  cover_letter   TEXT,
  status         ENUM('applied','shortlisted','interview','rejected','hired') DEFAULT 'applied',
  applied_on     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_application (job_id, candidate_id),
  FOREIGN KEY (job_id)       REFERENCES jobs(job_id)             ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id) ON DELETE CASCADE
);

-- ----------- SAVED JOBS -----------
CREATE TABLE saved_jobs (
  candidate_id INT NOT NULL,
  job_id       INT NOT NULL,
  saved_on     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (candidate_id, job_id),
  FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id) ON DELETE CASCADE,
  FOREIGN KEY (job_id)       REFERENCES jobs(job_id)             ON DELETE CASCADE
);

-- ----------- CONTACT MESSAGES -----------
CREATE TABLE contact_messages (
  message_id  INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  subject     VARCHAR(200),
  body        TEXT NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- SAMPLE SEED DATA
-- ============================================================
INSERT INTO categories (category_name, icon) VALUES
('IT & Software','💻'),('Data & Analytics','📊'),('Design','🎨'),
('Marketing','📣'),('Finance','💼'),('Sales/BD','🤝'),
('Engineering','🛠️'),('Content','✍️');

INSERT INTO skills (skill_name) VALUES
('Java'),('Python'),('SQL'),('React'),('Node.js'),('Figma'),
('Excel'),('SEO'),('Selenium'),('Communication');
INSERT INTO users (full_name, email, password_hash, role) VALUES
('Infosys HR','hr@infosys.com','hashed_pw','employer'),     -- 1
('Zomato HR','hr@zomato.com','hashed_pw','employer'),       -- 2
('Microsoft HR','hr@microsoft.com','hashed_pw','employer'), -- 3
('Swiggy HR','hr@swiggy.com','hashed_pw','employer'),       -- 4
('Flipkart HR','hr@flipkart.com','hashed_pw','employer'),   -- 5
('Razorpay HR','hr@razorpay.com','hashed_pw','employer'),   -- 6
('Nykaa HR','hr@nykaa.com','hashed_pw','employer'),         -- 7
('TCS HR','hr@tcs.com','hashed_pw','employer'),             -- 8
('Cred HR','hr@cred.com','hashed_pw','employer'),           -- 9
('Riya Sharma','riya@example.com','hashed_pw','candidate'); -- 10

INSERT INTO companies (user_id, name, industry, size, about) VALUES
(1,'Infosys','IT Services','10000+','Global leader in next-generation digital services.'),
(2,'Zomato','Food Tech','5000+','India''s largest food delivery platform.'),
(3,'Microsoft','Software','10000+','Cloud, productivity & gaming.'),
(4,'Swiggy','Food Tech','5000+','On-demand convenience platform.'),
(5,'Flipkart','E-Commerce','10000+','India''s largest e-commerce marketplace.'),
(6,'Razorpay','FinTech','1000-5000','Payments and banking infrastructure.'),
(7,'Nykaa','Beauty/Retail','5000+','Beauty & lifestyle commerce.'),
(8,'TCS','IT Services','10000+','Global IT services & consulting.'),
(9,'Cred','FinTech','1000-5000','Members-only credit card payments platform.');

-- Job IDs must match the frontend (script.js) static job list 1..9
INSERT INTO jobs (job_id, company_id, category_id, title, description, job_type, location, salary_min, salary_max, salary_period, deadline) VALUES
(1,1,1,'Software Engineer Trainee','Join our 2025 fresher batch as a software engineer trainee. 3-month training followed by project allocation.','Full-time','Bengaluru',400000,500000,'year','2026-08-31'),
(2,2,1,'Frontend Developer Intern','Work on consumer-facing web experiences. 6-month internship with PPO opportunity.','Internship','Remote',25000,25000,'month','2026-07-15'),
(3,3,2,'Data Analyst — Fresher','Analyze product usage data to drive decisions across Microsoft 365 teams.','Full-time','Hyderabad',700000,900000,'year','2026-09-30'),
(4,4,3,'UI/UX Design Intern','Design delightful customer experiences for the Swiggy app.','Internship','Bengaluru',30000,30000,'month','2026-07-31'),
(5,5,1,'Associate Product Manager','Drive product initiatives for Flipkart''s commerce platform.','Full-time','Bengaluru',1500000,2000000,'year','2026-08-15'),
(6,6,1,'Backend Engineer','Build scalable payment infrastructure used by millions of merchants.','Full-time','Bengaluru',1200000,1600000,'year','2026-09-15'),
(7,7,4,'Digital Marketing Trainee','Plan and execute digital marketing campaigns across paid and organic channels.','Full-time','Mumbai',450000,550000,'year','2026-08-20'),
(8,8,1,'QA Engineer — Entry Level','Test enterprise applications for global clients.','Full-time','Pune',350000,420000,'year','2026-09-01'),
(9,9,8,'Content Writer Intern','Craft witty, sharp copy across product and marketing surfaces.','Internship','Remote',20000,20000,'month','2026-07-25');

INSERT INTO candidates (user_id, city, qualification, college, graduation_year, cgpa)
VALUES (10,'Bengaluru','B.Tech CSE','VIT',2025,8.7);

-- ============================================================
-- USEFUL QUERIES
-- ============================================================
-- 1. All open jobs with company info
-- SELECT j.job_id, j.title, c.name AS company, j.location, j.job_type, j.salary_min, j.salary_max
-- FROM jobs j JOIN companies c ON c.company_id = j.company_id
-- WHERE j.status = 'open' ORDER BY j.posted_on DESC;

-- 2. Applications by a candidate
-- SELECT a.application_id, j.title, c.name AS company, a.status, a.applied_on
-- FROM applications a
-- JOIN jobs j      ON j.job_id = a.job_id
-- JOIN companies c ON c.company_id = j.company_id
-- WHERE a.candidate_id = 1;
