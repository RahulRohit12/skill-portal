-- SKILL PORTAL V16: Complete Domain -> Course -> Module -> Topic -> YouTube Video Seed Data
-- Ensures each Domain (Java Full Stack, Python Full Stack, Data Science & AI) has full realistic courses & playable YouTube links.
-- Students only see courses belonging to their assigned Domain / Batch.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Domains (courses table)
UPDATE courses
SET title = 'Java Full Stack',
    description = 'Complete Java Full Stack Engineering track: Core Java, MySQL, Hibernate, Advanced Java, Spring Boot, HTML & CSS, JavaScript, React, DSA, and Live Recordings.'
WHERE id = 1;

INSERT INTO courses (id, title, slug, description, thumbnail_url, order_index, is_published) VALUES
(3, 'Python Full Stack', 'python-full-stack', 'End-to-end Python Full Stack Engineering covering Core Python, MySQL, Django, REST APIs, HTML & CSS, and React.', 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800', 3, TRUE),
(4, 'Data Science & AI', 'data-science-ai', 'Applied Data Science, Python analytics, NumPy, Pandas, SQL, Machine Learning with Scikit-Learn, and BI dashboards.', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800', 4, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), is_published = TRUE;

-- 2. Sub-Batches per Domain (batches table)
INSERT INTO batches (id, name, code, description, course_id, start_date, end_date, is_active) VALUES
(10, 'Dec B1', 'JFS-DEC-B1', 'Java Full Stack — December Batch 1', 1, '2026-12-01', '2027-06-01', TRUE),
(11, 'Dec B2', 'JFS-DEC-B2', 'Java Full Stack — December Batch 2', 1, '2026-12-15', '2027-06-15', TRUE),
(12, 'Dec B1', 'PFS-DEC-B1', 'Python Full Stack — December Batch 1', 3, '2026-12-01', '2027-06-01', TRUE),
(13, 'Dec B1', 'DS-DEC-B1', 'Data Science & AI — December Batch 1', 4, '2026-12-01', '2027-06-01', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name), course_id = VALUES(course_id), is_active = TRUE;

-- Update existing Batch 1 (Java demo student's batch) to ensure course_id = 1
UPDATE batches SET course_id = 1 WHERE id = 1;

-- Fix Student 1 (Java demo student) primary enrollment to strictly Domain 1 (Java Full Stack)
DELETE FROM enrollments WHERE student_id = 1 AND course_id <> 1;
INSERT INTO enrollments (student_id, course_id, status) VALUES (1, 1, 'ACTIVE')
ON DUPLICATE KEY UPDATE status = 'ACTIVE';

-- 3. Sample Domain-specific Student Demo Accounts (Password: Student@123)
INSERT INTO users (id, email, password_hash, full_name, role, status, failed_login_attempts) VALUES
(10, 'python.student@skillportal.com', '$2a$10$Y1/hTslhNyi.WaXfVykPTebGJVT2XIlJ6xxhsThJiT3ulKzaszwdq', 'Aarav Python', 'ROLE_STUDENT', 'ACTIVE', 0),
(11, 'ds.student@skillportal.com', '$2a$10$Y1/hTslhNyi.WaXfVykPTebGJVT2XIlJ6xxhsThJiT3ulKzaszwdq', 'Meera Data', 'ROLE_STUDENT', 'ACTIVE', 0)
ON DUPLICATE KEY UPDATE email = VALUES(email), status = 'ACTIVE';

INSERT INTO students (id, user_id, student_id_number, phone, college, semester_or_year, batch_id, total_points, qr_token, qr_status, qr_generated_at) VALUES
(10, 10, 'STU-2026-P01', '+91 9876500101', 'RV College of Engineering', '2026 Passout', 12, 320, 'QR-PYTHON-DEMO-001', 'ACTIVE', CURRENT_TIMESTAMP),
(11, 11, 'STU-2026-D01', '+91 9876500102', 'BMS College of Engineering', '2026 Passout', 13, 340, 'QR-DS-DEMO-001', 'ACTIVE', CURRENT_TIMESTAMP)
ON DUPLICATE KEY UPDATE batch_id = VALUES(batch_id);

INSERT INTO enrollments (student_id, course_id, status) VALUES
(10, 3, 'ACTIVE'),
(11, 4, 'ACTIVE')
ON DUPLICATE KEY UPDATE status = 'ACTIVE';

-- 4. Update V2 placeholder YouTube links with real educational Java videos
UPDATE recorded_classes SET video_url = 'https://www.youtube.com/watch?v=xk4_1vDrzzo' WHERE id IN (1, 2, 3);

-- 5. Clean friendly Course Titles inside Domain 1 (Java Full Stack)
UPDATE subjects SET title = 'Core Java', description = 'Complete Core Java, JVM memory, OOPs, Collections, Exceptions & Java 21 features.' WHERE id = 1;
UPDATE subjects SET title = 'MySQL', description = 'Relational databases, ER diagrams, DDL/DML, Joins, Subqueries, and JDBC.' WHERE id = 2;
UPDATE subjects SET title = 'Spring & Spring Boot', description = 'Spring Core IoC, Spring Boot REST APIs, Spring Data JPA, and Spring Security.' WHERE id = 3;
UPDATE subjects SET title = 'React', description = 'Modern React components, hooks, state management, routing, and API integration.' WHERE id = 4;

-- Add remaining Java Full Stack Courses (Hibernate, Advanced Java, HTML & CSS, JavaScript, DSA, Live Class Recordings)
INSERT INTO subjects (id, course_id, title, description, order_index, is_published) VALUES
(101, 1, 'Hibernate', 'ORM fundamentals, Entity Lifecycle, JPA mappings, HQL queries & caching.', 5, TRUE),
(102, 1, 'Advanced Java', 'Enterprise JDBC, Servlets, JSP, Filters, Session tracking, and MVC web architecture.', 6, TRUE),
(103, 1, 'HTML & CSS', 'Semantic HTML5, Flexbox, Grid, Tailwind CSS, and responsive web design.', 7, TRUE),
(104, 1, 'JavaScript', 'Modern ES6+ JavaScript, DOM manipulation, closures, async/await & Fetch API.', 8, TRUE),
(105, 1, 'Data Structures & Algorithm', 'Arrays, Strings, Sliding Window, Linked Lists, Stacks, Queues, Trees & Graphs.', 9, TRUE),
(106, 1, 'Live Class Recordings', 'Daily recorded live full stack classes organized module-by-module.', 10, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description);

-- Add Python Full Stack Courses (Domain 3 ONLY)
INSERT INTO subjects (id, course_id, title, description, order_index, is_published) VALUES
(201, 3, 'Core Python', 'Python fundamentals, functions, data structures, OOPs, decorators, and file handling.', 1, TRUE),
(202, 3, 'MySQL for Python', 'Relational database design, SQL joins, indexing, and Python MySQL integration.', 2, TRUE),
(203, 3, 'Django Framework', 'MTV architecture, ORM models, authentication, admin panel & Django REST Framework.', 3, TRUE),
(204, 3, 'HTML, CSS & React', 'Responsive frontend pages connected to Python REST backends.', 4, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description);

-- Add Data Science & AI Courses (Domain 4 ONLY)
INSERT INTO subjects (id, course_id, title, description, order_index, is_published) VALUES
(301, 4, 'Python for Data Science', 'Python programming essentials for analytics, notebooks, and data workflows.', 1, TRUE),
(302, 4, 'NumPy & Pandas', 'Vectorized computation, DataFrame cleaning, grouping, merging & EDA.', 2, TRUE),
(303, 4, 'SQL & Data Analytics', 'Analytical SQL queries, window functions, CTEs, and reporting schemas.', 3, TRUE),
(304, 4, 'Machine Learning', 'Regression, classification, decision trees, clustering, and Scikit-Learn pipelines.', 4, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description);

-- 6. Modules across all Courses
INSERT INTO modules (id, subject_id, title, description, order_index, is_published) VALUES
-- Java Full Stack -> Core Java (additional modules)
(104, 1, 'Collections Framework & Java 8 Streams', 'List, Set, Map, HashMap internals, Lambda expressions & Stream API.', 4, TRUE),
-- Java Full Stack -> MySQL (id=2)
(105, 2, 'Introduction & ER Diagrams', 'Database fundamentals, ER modeling & relational schema conversion.', 1, TRUE),
(106, 2, 'DDL, DML & CRUD Operations', 'Data types, constraints, SELECT, INSERT, UPDATE, DELETE & clauses.', 2, TRUE),
(107, 2, 'Joins, Subqueries & Normalization', 'INNER/LEFT/RIGHT joins, GROUP BY, 1NF-3NF normalization & indexes.', 3, TRUE),
-- Java Full Stack -> Spring & Spring Boot (id=3)
(108, 3, 'Spring Core & Dependency Injection', 'IoC container, Beans, Annotations & ApplicationContext.', 1, TRUE),
(109, 3, 'Spring Boot REST APIs & MySQL', 'Controllers, DTOs, JPA repositories, validation & CRUD services.', 2, TRUE),
-- Java Full Stack -> React (id=4)
(110, 4, 'React Components, Props & Hooks', 'JSX, useState, useEffect, custom hooks & component composition.', 1, TRUE),
(111, 4, 'Routing & Full Stack API Integration', 'React Router, Axios interceptors, auth state & responsive UI.', 2, TRUE),
-- Java Full Stack -> Hibernate (id=101)
(112, 101, 'ORM & Entity Mapping', 'SessionFactory, Hibernate configuration, @Entity & associations.', 1, TRUE),
(113, 101, 'HQL & Caching Strategies', 'Hibernate Query Language, Criteria API & first/second-level cache.', 2, TRUE),
-- Java Full Stack -> Advanced Java (id=102)
(114, 102, 'JDBC & Connection Pooling', 'DriverManager, PreparedStatement, transactions & HikariCP.', 1, TRUE),
(115, 102, 'Servlets, JSP & MVC Pattern', 'Servlet lifecycle, RequestDispatcher, cookies, sessions & MVC.', 2, TRUE),
-- Java Full Stack -> HTML & CSS (id=103)
(116, 103, 'HTML5 & Semantic Layouts', 'Forms, tables, semantic tags & accessibility.', 1, TRUE),
(117, 103, 'CSS3, Flexbox & Grid', 'Responsive breakpoints, animations & utility-first styling.', 2, TRUE),
-- Java Full Stack -> JavaScript (id=104)
(118, 104, 'JavaScript Fundamentals & DOM', 'Variables, closures, prototypes, events & DOM traversal.', 1, TRUE),
(119, 104, 'Async JS, Promises & Fetch API', 'Event loop, callbacks, async/await & REST API calls.', 2, TRUE),
-- Java Full Stack -> DSA (id=105)
(120, 105, 'Arrays, Hashing & Two Pointers', 'Time complexity, prefix sums, sliding window & two pointers.', 1, TRUE),
(121, 105, 'Trees, Graphs & Dynamic Programming', 'BFS, DFS, shortest paths & DP memoization.', 2, TRUE),
-- Java Full Stack -> Live Class Recordings (7 Modules matching reference UI!)
(122, 106, 'Java', 'Daily recorded Core Java classroom lectures.', 1, TRUE),
(123, 106, 'Programming', 'Daily recorded programming logic & pattern sessions.', 2, TRUE),
(124, 106, 'SQL', 'Daily recorded MySQL & database design classes.', 3, TRUE),
(125, 106, 'HTML & CSS', 'Daily recorded frontend markup & styling classes.', 4, TRUE),
(126, 106, 'Advanced Java', 'Daily recorded JDBC, Servlets & Hibernate classes.', 5, TRUE),
(127, 106, 'JavaScript', 'Daily recorded JavaScript & DOM classes.', 6, TRUE),
(128, 106, 'Spring', 'Daily recorded Spring Boot & full stack project sessions.', 7, TRUE),

-- Python Full Stack (Domain 3)
(201, 201, 'Python Basics & Data Structures', 'Variables, loops, lists, tuples, dicts, sets & comprehensions.', 1, TRUE),
(202, 201, 'OOP & Modules in Python', 'Classes, inheritance, magic methods, decorators & virtualenvs.', 2, TRUE),
(203, 202, 'MySQL Queries & Joins', 'SQL CRUD, joins, constraints & database connectivity in Python.', 1, TRUE),
(204, 203, 'Django MTV, Models & REST APIs', 'Django projects, migrations, templates & DRF serializers.', 1, TRUE),
(205, 204, 'Frontend UI with HTML, CSS & React', 'Responsive UI components connected to Django REST APIs.', 1, TRUE),

-- Data Science & AI (Domain 4)
(301, 301, 'Python Foundations for Data', 'Python syntax, Jupyter workflows & functional data transformations.', 1, TRUE),
(302, 302, 'NumPy & Pandas DataFrames', 'Arrays, vectorization, cleaning missing values, groupby & merges.', 1, TRUE),
(303, 303, 'Analytical SQL & Aggregations', 'Joins, CTEs, ranking window functions & KPI extraction.', 1, TRUE),
(304, 304, 'Supervised & Unsupervised ML', 'Linear/logistic regression, trees, metrics & scikit-learn pipelines.', 1, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- 7. Topics (Video Lessons)
INSERT INTO topics (id, module_id, title, description, order_index, is_published) VALUES
-- Core Java Collections (module 104)
(101, 104, 'Java Collections, HashMap & Stream API', 'Complete walkthrough of List, Set, Map, and Streams in Java.', 1, TRUE),
-- MySQL (modules 105-107)
(102, 105, 'Introduction to Databases & ER Diagrams', 'Relational model basics and converting ER diagrams to tables.', 1, TRUE),
(103, 105, 'Datatypes, Constraints & Schema Design', 'Primary keys, foreign keys, NOT NULL, UNIQUE & CHECK.', 2, TRUE),
(104, 106, 'DDL, DML, DQL & CRUD Queries in MySQL', 'Writing CREATE, INSERT, SELECT, UPDATE and DELETE statements.', 1, TRUE),
(105, 107, 'SQL Joins, GROUP BY & Normalization', 'INNER JOIN, LEFT JOIN, 1NF, 2NF, 3NF and query optimization.', 1, TRUE),
-- Spring & Spring Boot (modules 108-109)
(106, 108, 'Spring Core IoC & Dependency Injection', 'Understanding beans, @Autowired, and Spring Boot starters.', 1, TRUE),
(107, 109, 'Full Stack Spring Boot + MySQL CRUD API', 'Building REST endpoints connected cleanly to MySQL.', 1, TRUE),
-- React (modules 110-111)
(108, 110, 'React Components, State & Hooks Mastery', 'Building interactive UI with useState, useEffect, and props.', 1, TRUE),
(109, 111, 'Connecting React Frontend to Spring Boot API', 'Fetching backend JSON data and rendering responsive views.', 1, TRUE),
-- Hibernate (modules 112-113)
(110, 112, 'Hibernate Architecture, Entities & Session', 'ORM concepts, annotations, and Hibernate persistence lifecycle.', 1, TRUE),
(111, 113, 'JPA Relationships, HQL & Spring Data JPA', 'OneToMany, ManyToOne, HQL queries, and CRUD repositories.', 1, TRUE),
-- Advanced Java (modules 114-115)
(112, 114, 'JDBC Connectivity & PreparedStatement', 'Connecting Java apps to MySQL safely without SQL injection.', 1, TRUE),
(113, 115, 'Servlets, JSP & MVC Architecture', 'Handling HTTP requests, responses, sessions, and JSP views.', 1, TRUE),
-- HTML & CSS (modules 116-117)
(114, 116, 'Semantic HTML5 Structure & Forms', 'Clean document structure, inputs, validation, and tables.', 1, TRUE),
(115, 117, 'Modern CSS3, Flexbox & Responsive Grids', 'Building mobile-friendly layouts with Flexbox & CSS Grid.', 1, TRUE),
-- JavaScript (modules 118-119)
(116, 118, 'JavaScript ES6+, Functions & DOM', 'Closures, arrow functions, array methods, and event handling.', 1, TRUE),
(117, 119, 'Async JavaScript, Promises & Fetch API', 'Working with asynchronous code and backend REST endpoints.', 1, TRUE),
-- DSA (modules 120-121)
(118, 120, 'Arrays, Hashing & Sliding Window Patterns', 'Essential interview problem-solving techniques.', 1, TRUE),
(119, 121, 'Trees, Graphs & Dynamic Programming', 'Mastering recursion, traversal algorithms, and DP.', 1, TRUE),
-- Live Class Recordings (modules 122-128)
(120, 122, 'Java_D01 - FSWD Introduction [15-06-2026]', 'Full Stack Web Development introduction and Java roadmap.', 1, TRUE),
(121, 122, 'Java_D02 - Evolution of HLL [16-06-2026]', 'Compilers, interpreters, platform independence, and bytecode.', 2, TRUE),
(122, 122, 'Java_D03 - Platform Independent & JVM [17-06-2026]', 'How JVM executes .class bytecode across operating systems.', 3, TRUE),
(123, 122, 'Java_D04 - Object Orientation [18-06-2026]', 'Classes, objects, encapsulation, and constructors in Java.', 4, TRUE),
(124, 123, 'Prog_D01 - Pattern Programming & Loops [22-06-2026]', 'Solving nested loop matrix and star patterns step-by-step.', 1, TRUE),
(125, 124, 'SQL_D01 - Relational Database & Normalization [25-06-2026]', 'Live class recording covering schema normalization and joins.', 1, TRUE),
(126, 125, 'Web_D01 - HTML5 & CSS3 Responsive UI [28-06-2026]', 'Live class recording on semantic markup and Flexbox grids.', 1, TRUE),
(127, 126, 'AdvJava_D01 - JDBC & Servlets Live Session [02-07-2026]', 'Connecting web layers to MySQL using JDBC & MVC.', 1, TRUE),
(128, 127, 'JS_D01 - DOM & Async Fetch Live Session [05-07-2026]', 'Interactive frontend events and REST API consumption.', 1, TRUE),
(129, 128, 'Spring_D01 - Spring Boot REST + React Live [10-07-2026]', 'End-to-end full stack Spring Boot + MySQL + React session.', 1, TRUE),

-- Python Full Stack Topics (Domain 3 ONLY)
(201, 201, 'Python_D01 - Complete Python Foundations', 'Core Python syntax, control flow, lists, dicts, and functions.', 1, TRUE),
(202, 202, 'Python_D02 - Object Oriented Python & Modules', 'Classes, inheritance, decorators, and virtual environments.', 1, TRUE),
(203, 203, 'MySQL_D01 - Database Queries & Joins for Python', 'SQL schemas, CRUD queries, and indexing with MySQL.', 1, TRUE),
(204, 204, 'Django_D01 - Full Django Web Framework Course', 'Models, migrations, views, templates, forms & admin.', 1, TRUE),
(205, 205, 'Frontend_D01 - React + HTML/CSS Integration', 'Connecting React components to Python REST APIs.', 1, TRUE),

-- Data Science & AI Topics (Domain 4 ONLY)
(301, 301, 'DS_D01 - Python for Data Science Foundations', 'Python data structures and analytical scripting.', 1, TRUE),
(302, 302, 'DS_D02 - NumPy, Pandas & Data Cleaning', 'DataFrames, vectorized operations, and exploratory analysis.', 1, TRUE),
(303, 303, 'DS_D03 - Analytical SQL & Window Functions', 'Complex aggregations and reporting queries in SQL.', 1, TRUE),
(304, 304, 'DS_D04 - Machine Learning with Scikit-Learn', 'Regression, classification, evaluation metrics & ML workflow.', 1, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- 8. Real Playable YouTube Recorded Classes mapped to every topic
INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(101, 101, 'Java Collections, HashMap & Streams', 'Recorded Java masterclass video.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 5400, 1, TRUE),
(102, 102, 'Introduction to Database & ER Diagrams', 'Database foundations & ER modeling.', 'https://www.youtube.com/watch?v=QpdhBUYk7Kk', 'https://img.youtube.com/vi/QpdhBUYk7Kk/hqdefault.jpg', 4020, 1, TRUE),
(103, 103, 'Datatypes, Constraints & Schema Design', 'MySQL table constraints & schema walkthrough.', 'https://www.youtube.com/watch?v=zbMHLJ0Jyd4', 'https://img.youtube.com/vi/zbMHLJ0Jyd4/hqdefault.jpg', 4980, 1, TRUE),
(104, 104, 'DDL, DML, DQL & CRUD in MySQL', 'Complete SQL CRUD & command reference.', 'https://www.youtube.com/watch?v=7S_tz1z_5bA', 'https://img.youtube.com/vi/7S_tz1z_5bA/hqdefault.jpg', 6300, 1, TRUE),
(105, 105, 'SQL Joins, GROUP BY & Normalization', 'INNER/LEFT/RIGHT joins & 1NF-3NF.', 'https://www.youtube.com/watch?v=2HVMiPPuPIM', 'https://img.youtube.com/vi/2HVMiPPuPIM/hqdefault.jpg', 5800, 1, TRUE),
(106, 106, 'Spring Core IoC & Spring Boot Fundamentals', 'Spring Boot architecture & dependency injection.', 'https://www.youtube.com/watch?v=5MgBikgcWnY', 'https://img.youtube.com/vi/5MgBikgcWnY/hqdefault.jpg', 5100, 1, TRUE),
(107, 107, 'Spring Boot REST API + MySQL Full Stack', 'Building CRUD REST APIs with Spring Boot & MySQL.', 'https://www.youtube.com/watch?v=Xh5w9v9sKQQ', 'https://img.youtube.com/vi/Xh5w9v9sKQQ/hqdefault.jpg', 6000, 1, TRUE),
(108, 108, 'React Full Course — Components & Hooks', 'Modern React.js hooks and state tutorial.', 'https://www.youtube.com/watch?v=bMknfKXIFA8', 'https://img.youtube.com/vi/bMknfKXIFA8/hqdefault.jpg', 7200, 1, TRUE),
(109, 109, 'React + Spring Boot Full Stack Integration', 'Connecting React frontend with Spring Boot CRUD.', 'https://www.youtube.com/watch?v=oxbQa_Go-KU', 'https://img.youtube.com/vi/oxbQa_Go-KU/hqdefault.jpg', 5400, 1, TRUE),
(110, 110, 'Hibernate ORM & Entity Mapping', 'Java Hibernate & JPA persistence concepts.', 'https://www.youtube.com/watch?v=oxbQa_Go-KU', 'https://img.youtube.com/vi/oxbQa_Go-KU/hqdefault.jpg', 4620, 1, TRUE),
(111, 111, 'Spring Data JPA, HQL & Associations', 'Repositories, entity relations, and HQL.', 'https://www.youtube.com/watch?v=Xh5w9v9sKQQ', 'https://img.youtube.com/vi/Xh5w9v9sKQQ/hqdefault.jpg', 4800, 1, TRUE),
(112, 112, 'JDBC Database Connectivity in Java', 'Database connections with JDBC & MySQL.', 'https://www.youtube.com/watch?v=HXV3zeRR3h4', 'https://img.youtube.com/vi/HXV3zeRR3h4/hqdefault.jpg', 4500, 1, TRUE),
(113, 113, 'Advanced Java — Servlets, JSP & MVC', 'Enterprise web flow in Java.', 'https://www.youtube.com/watch?v=5MgBikgcWnY', 'https://img.youtube.com/vi/5MgBikgcWnY/hqdefault.jpg', 5400, 1, TRUE),
(114, 114, 'HTML5 Semantics & Accessibility', 'HTML structure, forms, and layout foundations.', 'https://www.youtube.com/watch?v=G3e-cpL7ofc', 'https://img.youtube.com/vi/G3e-cpL7ofc/hqdefault.jpg', 5400, 1, TRUE),
(115, 115, 'CSS3 Flexbox, Grid & Responsive Design', 'Full HTML & CSS responsive masterclass.', 'https://www.youtube.com/watch?v=G3e-cpL7ofc', 'https://img.youtube.com/vi/G3e-cpL7ofc/hqdefault.jpg', 6600, 1, TRUE),
(116, 116, 'JavaScript Fundamentals & DOM Manipulation', 'Complete ES6+ JavaScript course.', 'https://www.youtube.com/watch?v=jS4aFq5-91M', 'https://img.youtube.com/vi/jS4aFq5-91M/hqdefault.jpg', 7200, 1, TRUE),
(117, 117, 'Async JavaScript, Promises & Fetch', 'Async JS & real API handling.', 'https://www.youtube.com/watch?v=jS4aFq5-91M', 'https://img.youtube.com/vi/jS4aFq5-91M/hqdefault.jpg', 5400, 1, TRUE),
(118, 118, 'Arrays, Hashing & Sliding Window', 'DSA problem solving patterns.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 5400, 1, TRUE),
(119, 119, 'Trees, Graphs & Dynamic Programming', 'Core DSA algorithms and interview patterns.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 6000, 1, TRUE),
-- Live Class Recordings
(120, 120, 'Java_D01 - FSWD Introduction [15-06-2026]', 'Full Stack Web Development Kickoff.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 6240, 1, TRUE),
(121, 121, 'Java_D02 - Evolution of HLL [16-06-2026]', 'Evolution of programming languages & Java.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 5640, 2, TRUE),
(122, 122, 'Java_D03 - Platform Independent [17-06-2026]', 'JVM architecture & Write Once Run Anywhere.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 6900, 3, TRUE),
(123, 123, 'Java_D04 - Object Orientation [18-06-2026]', 'Object-oriented design in Java.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 4740, 4, TRUE),
(124, 124, 'Prog_D01 - Pattern Programming [22-06-2026]', 'Logic building & loop optimization.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 5100, 1, TRUE),
(125, 125, 'SQL_D01 - Normalization & Joins [25-06-2026]', 'Relational schema normalization in MySQL.', 'https://www.youtube.com/watch?v=UrYLYV7WSHM', 'https://img.youtube.com/vi/UrYLYV7WSHM/hqdefault.jpg', 4800, 1, TRUE),
(126, 126, 'Web_D01 - HTML & CSS Responsive UI [28-06-2026]', 'Live frontend workshop.', 'https://www.youtube.com/watch?v=G3e-cpL7ofc', 'https://img.youtube.com/vi/G3e-cpL7ofc/hqdefault.jpg', 5400, 1, TRUE),
(127, 127, 'AdvJava_D01 - JDBC & Servlets [02-07-2026]', 'Enterprise JDBC & Servlet session.', 'https://www.youtube.com/watch?v=5MgBikgcWnY', 'https://img.youtube.com/vi/5MgBikgcWnY/hqdefault.jpg', 5200, 1, TRUE),
(128, 128, 'JS_D01 - DOM & Fetch API [05-07-2026]', 'Live JavaScript DOM & REST class.', 'https://www.youtube.com/watch?v=jS4aFq5-91M', 'https://img.youtube.com/vi/jS4aFq5-91M/hqdefault.jpg', 5100, 1, TRUE),
(129, 129, 'Spring_D01 - Spring Boot + React [10-07-2026]', 'Full Stack Spring Boot + MySQL + React session.', 'https://www.youtube.com/watch?v=Xh5w9v9sKQQ', 'https://img.youtube.com/vi/Xh5w9v9sKQQ/hqdefault.jpg', 5900, 1, TRUE),

-- Python Full Stack Videos (Domain 3)
(201, 201, 'Python Full Course for Beginners', 'Complete Python syntax, data structures & functions.', 'https://www.youtube.com/watch?v=xk4_1vDrzzo', 'https://img.youtube.com/vi/xk4_1vDrzzo/hqdefault.jpg', 7200, 1, TRUE),
(202, 202, 'Python OOP & Virtual Environments', 'Object-oriented Python & clean packaging.', 'https://www.youtube.com/watch?v=jr0hCusW2Z0', 'https://img.youtube.com/vi/jr0hCusW2Z0/hqdefault.jpg', 5400, 1, TRUE),
(203, 203, 'MySQL Full Course for Python Backends', 'Relational DBs, SQL CRUD & joins.', 'https://www.youtube.com/watch?v=7S_tz1z_5bA', 'https://img.youtube.com/vi/7S_tz1z_5bA/hqdefault.jpg', 6300, 1, TRUE),
(204, 204, 'Python Django Web Framework Full Course', 'Building Django web apps & APIs.', 'https://www.youtube.com/watch?v=F5mRW0jo-U4', 'https://img.youtube.com/vi/F5mRW0jo-U4/hqdefault.jpg', 8400, 1, TRUE),
(205, 205, 'React Frontend for Python Developers', 'React hooks & REST API integration.', 'https://www.youtube.com/watch?v=bMknfKXIFA8', 'https://img.youtube.com/vi/bMknfKXIFA8/hqdefault.jpg', 6000, 1, TRUE),

-- Data Science & AI Videos (Domain 4)
(301, 301, 'Learn Python for Data Science', 'Python basics tailored for data analytics.', 'https://www.youtube.com/watch?v=jr0hCusW2Z0', 'https://img.youtube.com/vi/jr0hCusW2Z0/hqdefault.jpg', 7200, 1, TRUE),
(302, 302, 'NumPy, Pandas & Data Cleaning Masterclass', 'Exploratory data analysis with Pandas & NumPy.', 'https://www.youtube.com/watch?v=jr0hCusW2Z0', 'https://img.youtube.com/vi/jr0hCusW2Z0/hqdefault.jpg', 6600, 1, TRUE),
(303, 303, 'SQL for Data Analytics & BI', 'Analytical SQL, aggregations & joins.', 'https://www.youtube.com/watch?v=HXV3zeRR3h4', 'https://img.youtube.com/vi/HXV3zeRR3h4/hqdefault.jpg', 5400, 1, TRUE),
(304, 304, 'Machine Learning & Scikit-Learn Intro', 'Building predictive models in Python.', 'https://www.youtube.com/watch?v=jr0hCusW2Z0', 'https://img.youtube.com/vi/jr0hCusW2Z0/hqdefault.jpg', 6300, 1, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title), video_url = VALUES(video_url);

SET FOREIGN_KEY_CHECKS = 1;
