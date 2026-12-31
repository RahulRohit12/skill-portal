-- SKILL PORTAL V25: Full Data Science & AI Courses/Playlists (59+ Verified YouTube Lessons),
-- Expanded Java Quiz MCQs (42 total), Java Coding Scenarios (18 total), Python & Django Lab (16 total),
-- NEW Assignment 11 (Data Science & AI Lab - 22 Qs), and Timed Placement Tests (2 & 3).

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- PART A: DATA SCIENCE & AI DOMAIN (course_id = 4) - COMPLETE PLAYLIST CURRICULUM
-- =============================================================================
-- Archive old 1-video V16 placeholders for Data Science & AI
UPDATE recorded_classes SET is_published = FALSE WHERE id IN (301, 302, 303, 304);
UPDATE topics SET is_deleted = TRUE, is_published = FALSE WHERE id IN (301, 302, 303, 304);
UPDATE modules SET is_deleted = TRUE, is_published = FALSE WHERE id IN (301, 302, 303, 304);

-- Ensure all 5 Data Science subjects exist cleanly under Domain 4
INSERT INTO subjects (id, course_id, title, description, order_index, is_published, is_deleted) VALUES
(301, 4, 'Python for Data Science', 'Data science roadmap, Python fundamentals, data structures, and Jupyter analytics setup.', 1, TRUE, FALSE),
(302, 4, 'NumPy & Pandas', 'Vectorized NumPy arrays, broadcasting, Pandas DataFrames, cleaning, indexing & GroupBy EDA.', 2, TRUE, FALSE),
(303, 4, 'SQL & Data Analytics', 'Analytical SQL queries, joins, business statistics, Matplotlib visualization & Power BI.', 3, TRUE, FALSE),
(304, 4, 'Machine Learning', 'Linear/logistic regression, gradient descent, decision trees, SVM, random forests & Scikit-Learn.', 4, TRUE, FALSE),
(305, 4, 'Deep Learning & Neural Networks', 'Perceptrons, activation functions, backpropagation, optimization, vanishing gradients & dropout.', 5, TRUE, FALSE)
ON DUPLICATE KEY UPDATE course_id=VALUES(course_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

-- Clean structured Modules for Data Science & AI
INSERT INTO modules (id, subject_id, title, description, order_index, is_published, is_deleted) VALUES
(451, 301, 'Python Foundations & Data Science Roadmap', 'Core Python syntax, strings, lists, control flow and complete beginner Data Science walkthrough.', 1, TRUE, FALSE),
(452, 302, 'NumPy Vectorized Arrays & Broadcasting', 'N-D arrays, slicing, reshaping, boolean masking and broadcasting with CampusX.', 1, TRUE, FALSE),
(453, 302, 'Pandas DataFrames, Cleaning & GroupBy', 'Importing CSVs, iloc, masking, value_counts, sorting, deduplication and GroupBy analysis.', 2, TRUE, FALSE),
(454, 303, 'SQL Analytics, Statistics & Data Visualization', 'MySQL reporting, business math & statistics, Matplotlib plots and Power BI / BI bootcamp.', 1, TRUE, FALSE),
(455, 304, 'Supervised Machine Learning with Python', 'Regression, gradient descent, one-hot encoding, classification, SVM and Random Forest.', 1, TRUE, FALSE),
(456, 305, 'Neural Networks & Backpropagation Mastery', 'Deep learning foundations, activation functions, chain rule backpropagation and dropout.', 1, TRUE, FALSE)
ON DUPLICATE KEY UPDATE subject_id=VALUES(subject_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

-- 1. Python for Data Science Topics & Videos (Module 451)
INSERT INTO topics (id, module_id, title, description, order_index, is_published, is_deleted) VALUES
(751, 451, 'What is Data Science? | Free Data Science Course for Beginners', 'Data Science fundamentals and industry applications.', 1, TRUE, FALSE),
(752, 451, 'Data Science Roadmap | Learn Data Science Skills Step-by-Step', 'Structured 6-month roadmap covering Python, SQL, Stats, and ML.', 2, TRUE, FALSE),
(753, 451, '1. Install Python on Windows & Environment Setup', 'Setting up Python 3 for data science development.', 3, TRUE, FALSE),
(754, 451, '2. Variables in Python for Data Workflows', 'Working with variables and numeric types in Python.', 4, TRUE, FALSE),
(755, 451, '3. Numbers & Arithmetic Operators in Python', 'Integers, floats, precision and mathematical operations.', 5, TRUE, FALSE),
(756, 451, '4. Strings & Text Manipulation in Python', 'Indexing, slicing and cleaning string columns.', 6, TRUE, FALSE),
(757, 451, '5. Lists & Sequence Operations in Python', 'Managing ordered datasets with Python lists.', 7, TRUE, FALSE),
(758, 451, '6. Conditional Logic (If / Elif / Else Statements)', 'Writing decision rules for data filtering.', 8, TRUE, FALSE),
(759, 451, '7. Complete Python for Data Science Masterclass (NumPy, Pandas, Matplotlib)', 'End-to-end freeCodeCamp Python Data Science course.', 9, TRUE, FALSE)
ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(751, 751, 'What is Data Science? | Free Data Science Course for Beginners', 'Data Science fundamentals and industry applications.', 'https://www.youtube.com/watch?v=JL_grPUnXzY', 'https://img.youtube.com/vi/JL_grPUnXzY/hqdefault.jpg', 900, 1, TRUE),
(752, 752, 'Data Science Roadmap | Learn Data Science Skills Step-by-Step', 'Structured roadmap covering Python, SQL, Stats, and ML.', 'https://www.youtube.com/watch?v=eaFaD_IBYW4', 'https://img.youtube.com/vi/eaFaD_IBYW4/hqdefault.jpg', 1200, 2, TRUE),
(753, 753, '1. Install Python on Windows & Environment Setup', 'Setting up Python 3 for data science development.', 'https://www.youtube.com/watch?v=6lBPM-MiGNI', 'https://img.youtube.com/vi/6lBPM-MiGNI/hqdefault.jpg', 600, 3, TRUE),
(754, 754, '2. Variables in Python for Data Workflows', 'Working with variables and numeric types in Python.', 'https://www.youtube.com/watch?v=8tCe1P_cgoY', 'https://img.youtube.com/vi/8tCe1P_cgoY/hqdefault.jpg', 720, 4, TRUE),
(755, 755, '3. Numbers & Arithmetic Operators in Python', 'Integers, floats, precision and mathematical operations.', 'https://www.youtube.com/watch?v=pd2_ZbhFT38', 'https://img.youtube.com/vi/pd2_ZbhFT38/hqdefault.jpg', 780, 5, TRUE),
(756, 756, '4. Strings & Text Manipulation in Python', 'Indexing, slicing and cleaning string columns.', 'https://www.youtube.com/watch?v=ez2N-hcwvcQ', 'https://img.youtube.com/vi/ez2N-hcwvcQ/hqdefault.jpg', 840, 6, TRUE),
(757, 757, '5. Lists & Sequence Operations in Python', 'Managing ordered datasets with Python lists.', 'https://www.youtube.com/watch?v=t0UTQ1eOH_g', 'https://img.youtube.com/vi/t0UTQ1eOH_g/hqdefault.jpg', 900, 7, TRUE),
(758, 758, '6. Conditional Logic (If / Elif / Else Statements)', 'Writing decision rules for data filtering.', 'https://www.youtube.com/watch?v=hNddJ3_hahk', 'https://img.youtube.com/vi/hNddJ3_hahk/hqdefault.jpg', 960, 8, TRUE),
(759, 759, '7. Complete Python for Data Science Masterclass (NumPy, Pandas, Matplotlib)', 'End-to-end freeCodeCamp Python Data Science course.', 'https://www.youtube.com/watch?v=LHBE6Q9XlzI', 'https://img.youtube.com/vi/LHBE6Q9XlzI/hqdefault.jpg', 7200, 9, TRUE)
ON DUPLICATE KEY UPDATE topic_id=VALUES(topic_id), title=VALUES(title), video_url=VALUES(video_url), thumbnail_url=VALUES(thumbnail_url), is_published=TRUE;

-- 2. NumPy Playlist Topics & Videos (Module 452)
INSERT INTO topics (id, module_id, title, description, order_index, is_published, is_deleted) VALUES
(760, 452, 'NumPy Part 1 - Introduction to NumPy', 'Why NumPy powers scientific computing in Python.', 1, TRUE, FALSE),
(761, 452, 'NumPy Part 2 - Installing & Using Jupyter Notebook', 'Interactive data exploration environment.', 2, TRUE, FALSE),
(762, 452, 'NumPy Part 3 - Creating N-Dimensional Arrays', 'zeros, ones, arange, linspace and random arrays.', 3, TRUE, FALSE),
(763, 452, 'NumPy Part 4 - Important Array Attributes (shape, dtype, ndim)', 'Inspecting memory layout and array shapes.', 4, TRUE, FALSE),
(764, 452, 'NumPy Part 5 - Python Lists vs NumPy Arrays', 'Memory efficiency and vectorized speed benchmarks.', 5, TRUE, FALSE),
(765, 452, 'NumPy Part 6 - Indexing, Slicing & Iteration', 'Multi-axis slicing and element traversal.', 6, TRUE, FALSE),
(766, 452, 'NumPy Part 7 - Elementwise & Matrix Operations', 'Arithmetic, dot product and statistical reductions.', 7, TRUE, FALSE),
(767, 452, 'NumPy Part 8 - Reshaping, Ravel & Transpose', 'Changing tensor dimensions cleanly.', 8, TRUE, FALSE),
(768, 452, 'NumPy Part 9 - Fancy Indexing in NumPy', 'Selecting non-contiguous indices dynamically.', 9, TRUE, FALSE),
(769, 452, 'NumPy Part 10 - Indexing with Boolean Arrays', 'Fast conditional masking across large arrays.', 10, TRUE, FALSE),
(770, 452, 'NumPy Part 11 - Plotting Graphs Using NumPy', 'Visualizing mathematical curves from NumPy grids.', 11, TRUE, FALSE),
(771, 452, 'NumPy Part 12 - Broadcasting Rules & Vectorization', 'Understanding dimension compatibility in NumPy.', 12, TRUE, FALSE)
ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(760, 760, 'NumPy Part 1 - Introduction to NumPy', 'Why NumPy powers scientific computing in Python.', 'https://www.youtube.com/watch?v=CpPLLp3snK4', 'https://img.youtube.com/vi/CpPLLp3snK4/hqdefault.jpg', 900, 1, TRUE),
(761, 761, 'NumPy Part 2 - Installing & Using Jupyter Notebook', 'Interactive data exploration environment.', 'https://www.youtube.com/watch?v=r7SmXZEtB0I', 'https://img.youtube.com/vi/r7SmXZEtB0I/hqdefault.jpg', 780, 2, TRUE),
(762, 762, 'NumPy Part 3 - Creating N-Dimensional Arrays', 'zeros, ones, arange, linspace and random arrays.', 'https://www.youtube.com/watch?v=9TKpRnoEb5s', 'https://img.youtube.com/vi/9TKpRnoEb5s/hqdefault.jpg', 1020, 3, TRUE),
(763, 763, 'NumPy Part 4 - Important Array Attributes (shape, dtype, ndim)', 'Inspecting memory layout and array shapes.', 'https://www.youtube.com/watch?v=ikx70DFC2T8', 'https://img.youtube.com/vi/ikx70DFC2T8/hqdefault.jpg', 720, 4, TRUE),
(764, 764, 'NumPy Part 5 - Python Lists vs NumPy Arrays', 'Memory efficiency and vectorized speed benchmarks.', 'https://www.youtube.com/watch?v=f7mcmDm7QFs', 'https://img.youtube.com/vi/f7mcmDm7QFs/hqdefault.jpg', 840, 5, TRUE),
(765, 765, 'NumPy Part 6 - Indexing, Slicing & Iteration', 'Multi-axis slicing and element traversal.', 'https://www.youtube.com/watch?v=WUcwaevTlAk', 'https://img.youtube.com/vi/WUcwaevTlAk/hqdefault.jpg', 960, 6, TRUE),
(766, 766, 'NumPy Part 7 - Elementwise & Matrix Operations', 'Arithmetic, dot product and statistical reductions.', 'https://www.youtube.com/watch?v=7VVZIkCcTHU', 'https://img.youtube.com/vi/7VVZIkCcTHU/hqdefault.jpg', 900, 7, TRUE),
(767, 767, 'NumPy Part 8 - Reshaping, Ravel & Transpose', 'Changing tensor dimensions cleanly.', 'https://www.youtube.com/watch?v=_1iVPLntjLQ', 'https://img.youtube.com/vi/_1iVPLntjLQ/hqdefault.jpg', 840, 8, TRUE),
(768, 768, 'NumPy Part 9 - Fancy Indexing in NumPy', 'Selecting non-contiguous indices dynamically.', 'https://www.youtube.com/watch?v=ilqFp9KHW98', 'https://img.youtube.com/vi/ilqFp9KHW98/hqdefault.jpg', 660, 9, TRUE),
(769, 769, 'NumPy Part 10 - Indexing with Boolean Arrays', 'Fast conditional masking across large arrays.', 'https://www.youtube.com/watch?v=xqF-xqTDbQk', 'https://img.youtube.com/vi/xqF-xqTDbQk/hqdefault.jpg', 720, 10, TRUE),
(770, 770, 'NumPy Part 11 - Plotting Graphs Using NumPy', 'Visualizing mathematical curves from NumPy grids.', 'https://www.youtube.com/watch?v=cm1wja3OLc4', 'https://img.youtube.com/vi/cm1wja3OLc4/hqdefault.jpg', 780, 11, TRUE),
(771, 771, 'NumPy Part 12 - Broadcasting Rules & Vectorization', 'Understanding dimension compatibility in NumPy.', 'https://www.youtube.com/watch?v=LaKAA7Z84so', 'https://img.youtube.com/vi/LaKAA7Z84so/hqdefault.jpg', 1080, 12, TRUE)
ON DUPLICATE KEY UPDATE topic_id=VALUES(topic_id), title=VALUES(title), video_url=VALUES(video_url), thumbnail_url=VALUES(thumbnail_url), is_published=TRUE;

-- 3. Pandas Playlist Topics & Videos (Module 453)
INSERT INTO topics (id, module_id, title, description, order_index, is_published, is_deleted) VALUES
(772, 453, 'Pandas Part 1 - Introduction to Pandas DataFrames & Series', 'Tabular data analysis foundations.', 1, TRUE, FALSE),
(773, 453, 'Pandas Part 2 - Importing Datasets Using read_csv()', 'Loading real CSV data into Pandas.', 2, TRUE, FALSE),
(774, 453, 'Pandas Part 3 - Important DataFrame Functions & Attributes', 'info, describe, head, tail and shape.', 3, TRUE, FALSE),
(775, 453, 'Pandas Part 4 - Fetching Rows & Columns Using iloc & loc', 'Positional vs label-based indexing in DataFrames.', 4, TRUE, FALSE),
(776, 453, 'Pandas Part 5 - Filtering DataFrames with Boolean Masking', 'Multi-condition querying of datasets.', 5, TRUE, FALSE),
(777, 453, 'Pandas Part 6 - Frequency Counts with value_counts()', 'Quick categorical distributions and summaries.', 6, TRUE, FALSE),
(778, 453, 'Pandas Part 7 - Exploratory Plotting with Pandas .plot()', 'Quick bar, line, and histogram plots.', 7, TRUE, FALSE),
(779, 453, 'Pandas Part 8 - Series Operations & Vector Alignment', 'Index-aligned Series arithmetic.', 8, TRUE, FALSE),
(780, 453, 'Pandas Part 9 - Sorting DataFrames with sort_values()', 'Single and multi-column sorting.', 9, TRUE, FALSE),
(781, 453, 'Pandas Part 10 - Cleaning Duplicates with drop_duplicates()', 'Removing duplicate rows safely.', 10, TRUE, FALSE),
(782, 453, 'Pandas Part 11 - Mastering the groupby() Function', 'Split-Apply-Combine aggregations in Pandas.', 11, TRUE, FALSE),
(783, 453, 'Pandas Part 12 - Real-World GroupBy Case Study (IPL Dataset)', 'Hands-on analytics project on IPL dataset.', 12, TRUE, FALSE),
(784, 453, 'Pandas Deep Dive (Corey Schafer) - Data Analysis Setup', 'Best-practice DataFrame inspection workflow.', 13, TRUE, FALSE)
ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(772, 772, 'Pandas Part 1 - Introduction to Pandas DataFrames & Series', 'Tabular data analysis foundations.', 'https://www.youtube.com/watch?v=kq9Vmg5d7Sk', 'https://img.youtube.com/vi/kq9Vmg5d7Sk/hqdefault.jpg', 900, 1, TRUE),
(773, 773, 'Pandas Part 2 - Importing Datasets Using read_csv()', 'Loading real CSV data into Pandas.', 'https://www.youtube.com/watch?v=8ZUfMoVTQWk', 'https://img.youtube.com/vi/8ZUfMoVTQWk/hqdefault.jpg', 840, 2, TRUE),
(774, 774, 'Pandas Part 3 - Important DataFrame Functions & Attributes', 'info, describe, head, tail and shape.', 'https://www.youtube.com/watch?v=VZppgndl37A', 'https://img.youtube.com/vi/VZppgndl37A/hqdefault.jpg', 900, 3, TRUE),
(775, 775, 'Pandas Part 4 - Fetching Rows & Columns Using iloc & loc', 'Positional vs label-based indexing in DataFrames.', 'https://www.youtube.com/watch?v=gGaZCSvuMGA', 'https://img.youtube.com/vi/gGaZCSvuMGA/hqdefault.jpg', 960, 4, TRUE),
(776, 776, 'Pandas Part 5 - Filtering DataFrames with Boolean Masking', 'Multi-condition querying of datasets.', 'https://www.youtube.com/watch?v=jldb3d-_WIw', 'https://img.youtube.com/vi/jldb3d-_WIw/hqdefault.jpg', 900, 5, TRUE),
(777, 777, 'Pandas Part 6 - Frequency Counts with value_counts()', 'Quick categorical distributions and summaries.', 'https://www.youtube.com/watch?v=-FLYZFOV_Nw', 'https://img.youtube.com/vi/-FLYZFOV_Nw/hqdefault.jpg', 780, 6, TRUE),
(778, 778, 'Pandas Part 7 - Exploratory Plotting with Pandas .plot()', 'Quick bar, line, and histogram plots.', 'https://www.youtube.com/watch?v=gRjVsiK4OHQ', 'https://img.youtube.com/vi/gRjVsiK4OHQ/hqdefault.jpg', 840, 7, TRUE),
(779, 779, 'Pandas Part 8 - Series Operations & Vector Alignment', 'Index-aligned Series arithmetic.', 'https://www.youtube.com/watch?v=KoB-nvqywLM', 'https://img.youtube.com/vi/KoB-nvqywLM/hqdefault.jpg', 780, 8, TRUE),
(780, 780, 'Pandas Part 9 - Sorting DataFrames with sort_values()', 'Single and multi-column sorting.', 'https://www.youtube.com/watch?v=KbkJ7mhKgC4', 'https://img.youtube.com/vi/KbkJ7mhKgC4/hqdefault.jpg', 840, 9, TRUE),
(781, 781, 'Pandas Part 10 - Cleaning Duplicates with drop_duplicates()', 'Removing duplicate rows safely.', 'https://www.youtube.com/watch?v=YfOsU9xqCqY', 'https://img.youtube.com/vi/YfOsU9xqCqY/hqdefault.jpg', 900, 10, TRUE),
(782, 782, 'Pandas Part 11 - Mastering the groupby() Function', 'Split-Apply-Combine aggregations in Pandas.', 'https://www.youtube.com/watch?v=OoKUc6VD5dU', 'https://img.youtube.com/vi/OoKUc6VD5dU/hqdefault.jpg', 1020, 11, TRUE),
(783, 783, 'Pandas Part 12 - Real-World GroupBy Case Study (IPL Dataset)', 'Hands-on analytics project on IPL dataset.', 'https://www.youtube.com/watch?v=exelwvB46DU', 'https://img.youtube.com/vi/exelwvB46DU/hqdefault.jpg', 1320, 12, TRUE),
(784, 784, 'Pandas Deep Dive (Corey Schafer) - Data Analysis Setup', 'Best-practice DataFrame inspection workflow.', 'https://www.youtube.com/watch?v=ZyhVh-qRZPA', 'https://img.youtube.com/vi/ZyhVh-qRZPA/hqdefault.jpg', 1800, 13, TRUE)
ON DUPLICATE KEY UPDATE topic_id=VALUES(topic_id), title=VALUES(title), video_url=VALUES(video_url), thumbnail_url=VALUES(thumbnail_url), is_published=TRUE;

-- 4. SQL, Statistics & Data Visualization Topics & Videos (Module 454)
INSERT INTO topics (id, module_id, title, description, order_index, is_published, is_deleted) VALUES
(785, 454, 'SQL Tutorial for Data Scientists & Analysts', 'Database tables, SELECT, JOINs and analytical aggregations.', 1, TRUE, FALSE),
(786, 454, 'Business Math & Statistics for Data Science', 'Mean, median, standard deviation, percentiles and distributions.', 2, TRUE, FALSE),
(787, 454, 'Data Analysis with Python Full Course (NumPy, Pandas, Viz)', 'Complete exploratory analytics project workflow.', 3, TRUE, FALSE),
(788, 454, 'Matplotlib Tutorial - Creating & Customizing Plots', 'Publication-quality charts in Python.', 4, TRUE, FALSE),
(789, 454, 'SQL Joins, GROUP BY & Database Normalization', 'Combining multi-table datasets cleanly in SQL.', 5, TRUE, FALSE),
(790, 454, 'Data Analyst Bootcamp (SQL, Tableau, Power BI & Python)', 'Complete end-to-end analytics portfolio walkthrough.', 6, TRUE, FALSE)
ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(785, 785, 'SQL Tutorial for Data Scientists & Analysts', 'Database tables, SELECT, JOINs and analytical aggregations.', 'https://www.youtube.com/watch?v=Rm0xH2Vpfi0', 'https://img.youtube.com/vi/Rm0xH2Vpfi0/hqdefault.jpg', 2400, 1, TRUE),
(786, 786, 'Business Math & Statistics for Data Science', 'Mean, median, standard deviation, percentiles and distributions.', 'https://www.youtube.com/watch?v=npgbI8KYvN8', 'https://img.youtube.com/vi/npgbI8KYvN8/hqdefault.jpg', 2700, 2, TRUE),
(787, 787, 'Data Analysis with Python Full Course (NumPy, Pandas, Viz)', 'Complete exploratory analytics project workflow.', 'https://www.youtube.com/watch?v=GPVsHOlRBBI', 'https://img.youtube.com/vi/GPVsHOlRBBI/hqdefault.jpg', 7200, 3, TRUE),
(788, 788, 'Matplotlib Tutorial - Creating & Customizing Plots', 'Publication-quality charts in Python.', 'https://www.youtube.com/watch?v=UO98lJQ3QGI', 'https://img.youtube.com/vi/UO98lJQ3QGI/hqdefault.jpg', 1620, 4, TRUE),
(789, 789, 'SQL Joins, GROUP BY & Database Normalization', 'Combining multi-table datasets cleanly in SQL.', 'https://www.youtube.com/watch?v=2HVMiPPuPIM', 'https://img.youtube.com/vi/2HVMiPPuPIM/hqdefault.jpg', 3600, 5, TRUE),
(790, 790, 'Data Analyst Bootcamp (SQL, Tableau, Power BI & Python)', 'Complete end-to-end analytics portfolio walkthrough.', 'https://www.youtube.com/watch?v=RxsVgfAcqEA', 'https://img.youtube.com/vi/RxsVgfAcqEA/hqdefault.jpg', 7200, 6, TRUE)
ON DUPLICATE KEY UPDATE topic_id=VALUES(topic_id), title=VALUES(title), video_url=VALUES(video_url), thumbnail_url=VALUES(thumbnail_url), is_published=TRUE;

-- 5. Machine Learning Playlist Topics & Videos (Module 455)
INSERT INTO topics (id, module_id, title, description, order_index, is_published, is_deleted) VALUES
(791, 455, 'ML 01: What is Machine Learning?', 'Supervised vs Unsupervised learning paradigms.', 1, TRUE, FALSE),
(792, 455, 'ML 02: Linear Regression (Single Variable)', 'Fitting y = mx + b and minimizing MSE.', 2, TRUE, FALSE),
(793, 455, 'ML 03: Linear Regression (Multiple Variables)', 'Multi-feature predictive modeling.', 3, TRUE, FALSE),
(794, 455, 'ML 04: Gradient Descent & Cost Function Math', 'Iterative optimization of weights and learning rate.', 4, TRUE, FALSE),
(795, 455, 'ML 05: Saving Trained Models with Joblib & Pickle', 'Model persistence for production APIs.', 5, TRUE, FALSE),
(796, 455, 'ML 06: Dummy Variables & One-Hot Encoding', 'Handling categorical columns without dummy variable trap.', 6, TRUE, FALSE),
(797, 455, 'ML 07: Train-Test Split & Model Validation', 'Preventing overfitting with unseen test splits.', 7, TRUE, FALSE),
(798, 455, 'ML 08: Logistic Regression (Binary Classification)', 'Sigmoid activation and probability thresholds.', 8, TRUE, FALSE),
(799, 455, 'ML 09: Logistic Regression (Multiclass Classification)', 'Confusion matrices and multi-label prediction.', 9, TRUE, FALSE),
(800, 455, 'ML 10: Decision Tree Classifier', 'Entropy, Gini impurity and tree splitting.', 10, TRUE, FALSE),
(801, 455, 'ML 11: Support Vector Machine (SVM)', 'Hyperplanes, margins and kernel tricks.', 11, TRUE, FALSE),
(802, 455, 'ML 12: Random Forest Ensemble Algorithm', 'Bagging decision trees for high accuracy.', 12, TRUE, FALSE)
ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(791, 791, 'ML 01: What is Machine Learning?', 'Supervised vs Unsupervised learning paradigms.', 'https://www.youtube.com/watch?v=gmvvaobm7eQ', 'https://img.youtube.com/vi/gmvvaobm7eQ/hqdefault.jpg', 900, 1, TRUE),
(792, 792, 'ML 02: Linear Regression (Single Variable)', 'Fitting y = mx + b and minimizing MSE.', 'https://www.youtube.com/watch?v=8jazNUpO3lQ', 'https://img.youtube.com/vi/8jazNUpO3lQ/hqdefault.jpg', 1200, 2, TRUE),
(793, 793, 'ML 03: Linear Regression (Multiple Variables)', 'Multi-feature predictive modeling.', 'https://www.youtube.com/watch?v=J_LnPL3Qg70', 'https://img.youtube.com/vi/J_LnPL3Qg70/hqdefault.jpg', 1080, 3, TRUE),
(794, 794, 'ML 04: Gradient Descent & Cost Function Math', 'Iterative optimization of weights and learning rate.', 'https://www.youtube.com/watch?v=vsWrXfO3wWw', 'https://img.youtube.com/vi/vsWrXfO3wWw/hqdefault.jpg', 1440, 4, TRUE),
(795, 795, 'ML 05: Saving Trained Models with Joblib & Pickle', 'Model persistence for production APIs.', 'https://www.youtube.com/watch?v=KfnhNlD8WZI', 'https://img.youtube.com/vi/KfnhNlD8WZI/hqdefault.jpg', 780, 5, TRUE),
(796, 796, 'ML 06: Dummy Variables & One-Hot Encoding', 'Handling categorical columns without dummy variable trap.', 'https://www.youtube.com/watch?v=9yl6-HEY7_s', 'https://img.youtube.com/vi/9yl6-HEY7_s/hqdefault.jpg', 1140, 6, TRUE),
(797, 797, 'ML 07: Train-Test Split & Model Validation', 'Preventing overfitting with unseen test splits.', 'https://www.youtube.com/watch?v=fwY9Qv96DJY', 'https://img.youtube.com/vi/fwY9Qv96DJY/hqdefault.jpg', 720, 7, TRUE),
(798, 798, 'ML 08: Logistic Regression (Binary Classification)', 'Sigmoid activation and probability thresholds.', 'https://www.youtube.com/watch?v=zM4VZR0px8E', 'https://img.youtube.com/vi/zM4VZR0px8E/hqdefault.jpg', 1020, 8, TRUE),
(799, 799, 'ML 09: Logistic Regression (Multiclass Classification)', 'Confusion matrices and multi-label prediction.', 'https://www.youtube.com/watch?v=J5bXOOmkopc', 'https://img.youtube.com/vi/J5bXOOmkopc/hqdefault.jpg', 1140, 9, TRUE),
(800, 800, 'ML 10: Decision Tree Classifier', 'Entropy, Gini impurity and tree splitting.', 'https://www.youtube.com/watch?v=PHxYNGo8NcI', 'https://img.youtube.com/vi/PHxYNGo8NcI/hqdefault.jpg', 1200, 10, TRUE),
(801, 801, 'ML 11: Support Vector Machine (SVM)', 'Hyperplanes, margins and kernel tricks.', 'https://www.youtube.com/watch?v=FB5EdxAGxQg', 'https://img.youtube.com/vi/FB5EdxAGxQg/hqdefault.jpg', 1260, 11, TRUE),
(802, 802, 'ML 12: Random Forest Ensemble Algorithm', 'Bagging decision trees for high accuracy.', 'https://www.youtube.com/watch?v=ok2s1vV9XW0', 'https://img.youtube.com/vi/ok2s1vV9XW0/hqdefault.jpg', 960, 12, TRUE)
ON DUPLICATE KEY UPDATE topic_id=VALUES(topic_id), title=VALUES(title), video_url=VALUES(video_url), thumbnail_url=VALUES(thumbnail_url), is_published=TRUE;

-- 6. Deep Learning & Neural Networks Topics & Videos (Module 456)
INSERT INTO topics (id, module_id, title, description, order_index, is_published, is_deleted) VALUES
(803, 456, 'DL 01: Deep Learning Roadmap & Architecture Overview', 'How modern AI & Deep Learning work end-to-end.', 1, TRUE, FALSE),
(804, 456, 'DL 02: Introduction to Artificial Neural Networks', 'Perceptrons, weights, bias and forward pass.', 2, TRUE, FALSE),
(805, 456, 'DL 03: Activation Functions (Sigmoid, Tanh, ReLU, LeakyReLU)', 'Introducing non-linearity into neural layers.', 3, TRUE, FALSE),
(806, 456, 'DL 04: Training Neural Networks with Backpropagation', 'Loss functions and gradient flow intuition.', 4, TRUE, FALSE),
(807, 456, 'DL 05: Multi-Layer Neural Network & Chain Rule', 'Partial derivatives across deep hidden layers.', 5, TRUE, FALSE),
(808, 456, 'DL 06: Vanishing & Exploding Gradient Problems', 'Causes and practical solutions (ReLU, BatchNorm, ResNet).', 6, TRUE, FALSE),
(809, 456, 'DL 07: Dropout Regularization in Deep Neural Networks', 'Preventing co-adaptation and overfitting.', 7, TRUE, FALSE)
ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), description=VALUES(description), order_index=VALUES(order_index), is_published=TRUE, is_deleted=FALSE;

INSERT INTO recorded_classes (id, topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) VALUES
(803, 803, 'DL 01: Deep Learning Roadmap & Architecture Overview', 'How modern AI & Deep Learning work end-to-end.', 'https://www.youtube.com/watch?v=9jA0KjS7V_c', 'https://img.youtube.com/vi/9jA0KjS7V_c/hqdefault.jpg', 900, 1, TRUE),
(804, 804, 'DL 02: Introduction to Artificial Neural Networks', 'Perceptrons, weights, bias and forward pass.', 'https://www.youtube.com/watch?v=DKSZHN7jftI', 'https://img.youtube.com/vi/DKSZHN7jftI/hqdefault.jpg', 1080, 2, TRUE),
(805, 805, 'DL 03: Activation Functions (Sigmoid, Tanh, ReLU, LeakyReLU)', 'Introducing non-linearity into neural layers.', 'https://www.youtube.com/watch?v=SXrXUqDjICA', 'https://img.youtube.com/vi/SXrXUqDjICA/hqdefault.jpg', 1200, 3, TRUE),
(806, 806, 'DL 04: Training Neural Networks with Backpropagation', 'Loss functions and gradient flow intuition.', 'https://www.youtube.com/watch?v=mH9GBJ6og5A', 'https://img.youtube.com/vi/mH9GBJ6og5A/hqdefault.jpg', 1140, 4, TRUE),
(807, 807, 'DL 05: Multi-Layer Neural Network & Chain Rule', 'Partial derivatives across deep hidden layers.', 'https://www.youtube.com/watch?v=CRB266Eyjkg', 'https://img.youtube.com/vi/CRB266Eyjkg/hqdefault.jpg', 1020, 5, TRUE),
(808, 808, 'DL 06: Vanishing & Exploding Gradient Problems', 'Causes and practical solutions (ReLU, BatchNorm, ResNet).', 'https://www.youtube.com/watch?v=JIWXbzRXk1I', 'https://img.youtube.com/vi/JIWXbzRXk1I/hqdefault.jpg', 960, 6, TRUE),
(809, 809, 'DL 07: Dropout Regularization in Deep Neural Networks', 'Preventing co-adaptation and overfitting.', 'https://www.youtube.com/watch?v=XmLYl17DbbA', 'https://img.youtube.com/vi/XmLYl17DbbA/hqdefault.jpg', 900, 7, TRUE)
ON DUPLICATE KEY UPDATE topic_id=VALUES(topic_id), title=VALUES(title), video_url=VALUES(video_url), thumbnail_url=VALUES(thumbnail_url), is_published=TRUE;

-- =============================================================================
-- PART B: EXPAND ASSIGNMENT 1 (JAVA QUIZ) TO 42 INTERVIEW MCQS (210 MARKS)
-- =============================================================================
UPDATE assignments SET total_marks = 210, description = 'Comprehensive Java Interview Quiz: 42 curated MCQs covering Core Java, OOP, Collections, Streams, Concurrency, JVM, JDBC & Design Patterns.' WHERE id = 1;

INSERT INTO assignment_sections (id, assignment_id, section_number, topic_name, title, description, order_index) VALUES
(1015, 1, 5, 'Enterprise Java & Design Patterns', 'JDBC, Servlets & Design Patterns', 'PreparedStatement SQL injection safety, Servlet lifecycle, Singleton & Factory patterns', 5)
ON DUPLICATE KEY UPDATE topic_name=VALUES(topic_name), title=VALUES(title), description=VALUES(description), section_number=VALUES(section_number);

-- 18 New Java Quiz MCQs (2001..2018)
INSERT INTO questions (id, title, description, explanation, question_type, difficulty, marks, tags, is_active, current_version) VALUES
(2001, 'StringBuilder vs StringBuffer Thread Safety', 'Which class provides mutable character sequences with synchronized (thread-safe) methods?', '`StringBuffer` synchronizes all mutation methods for multi-threaded safety, whereas `StringBuilder` is faster for single-threaded use.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,Strings', TRUE, 1),
(2002, 'Integer Wrapper Cache (-128 to 127)', 'What does `(Integer.valueOf(100) == Integer.valueOf(100))` evaluate to vs `(Integer.valueOf(200) == Integer.valueOf(200))`?', 'Java caches `Integer` objects in `-128..127` via `IntegerCache`, so `100 == 100` is `true` while `200 == 200` is `false`.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,Fundamentals', TRUE, 1),
(2003, 'Resolving Default Method Diamond Conflict', 'When a Java class implements two interfaces that define the same `default` method signature, how must it resolve the conflict?', 'The implementing class must explicitly override the method and can invoke a chosen interface using `InterfaceName.super.method()`.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,OOP', TRUE, 1),
(2004, 'Marker Interfaces & Serialization', 'What is the purpose of a Java Marker Interface such as `Serializable` or `Cloneable`?', 'Marker interfaces contain no abstract methods and signal runtime/compiler metadata or capability to the JVM.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,OOP', TRUE, 1),
(2005, 'Fail-Fast vs Fail-Safe Iterators', 'Which collection iterator throws `ConcurrentModificationException` if the underlying collection is structurally modified during iteration?', '`ArrayList` and `HashMap` iterators are fail-fast via `modCount`; `CopyOnWriteArrayList` and `ConcurrentHashMap` use fail-safe/weakly consistent iteration.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,Collections', TRUE, 1),
(2006, 'TreeSet Null & Ordering Contract', 'Why does inserting `null` into a `TreeSet` throw `NullPointerException` in Java 8+?', '`TreeSet` compares keys using `Comparable`/`Comparator` to maintain sorted Red-Black tree ordering, so `null` cannot be compared.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,Collections', TRUE, 1),
(2007, 'try-with-resources Contract', 'Which interface must a resource class implement to be managed automatically inside a Java `try (Resource r = ...)` block?', 'Resources declared in `try-with-resources` must implement `java.lang.AutoCloseable` (parent of `Closeable`).', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,Exceptions', TRUE, 1),
(2008, 'Checked vs Unchecked Exception Handling', 'Which statement accurately distinguishes Checked and Unchecked exceptions in Java?', 'Checked exceptions (like `IOException`) must be caught or declared with `throws`; unchecked (`RuntimeException`) need not be declared.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,Exceptions', TRUE, 1),
(2009, 'Stream partitioningBy vs groupingBy', 'What return type does `Collectors.partitioningBy(predicate)` produce?', '`partitioningBy` always returns a `Map<Boolean, List<T>>` with two keys (`true` and `false`).', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,Streams', TRUE, 1),
(2010, 'Stream Lazy Evaluation', 'When do intermediate Java Stream operations such as `filter()` and `map()` actually execute?', 'Intermediate operations are lazy and only execute when a terminal operation (`collect`, `count`, `forEach`, etc.) is invoked.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,Streams', TRUE, 1),
(2011, 'Thread vs Runnable Best Practice', 'Why is implementing `Runnable` (or `Callable`) generally preferred over extending `Thread`?', 'Java supports single class inheritance only, so implementing `Runnable` decouples the task from the thread runner and fits `ExecutorService`.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,Concurrency', TRUE, 1),
(2012, 'Heap Memory vs Metaspace in JVM', 'In Java 8+ (OpenJDK 21), where are class metadata structures stored after replacing PermGen?', 'Class metadata moved from PermGen to native off-heap **Metaspace**, while object instances live in the **Heap**.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,JVM', TRUE, 1),
(2013, 'PreparedStatement vs Statement Security', 'Why is `PreparedStatement` strongly preferred over `Statement` in JDBC applications?', '`PreparedStatement` pre-compiles parameterized queries and binds arguments safely, preventing SQL injection attacks.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,JDBC', TRUE, 1),
(2014, 'JDBC Transaction Management', 'Before executing multiple dependent SQL updates as an atomic JDBC transaction, what must be set on the `Connection`?', 'Set `conn.setAutoCommit(false)` so changes are persisted only on `conn.commit()` or reverted via `conn.rollback()`.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,JDBC', TRUE, 1),
(2015, 'Servlet Lifecycle Order', 'What is the exact invocation order of standard Jakarta Servlet lifecycle methods?', 'The container calls `init()` once on initialization, `service()` per HTTP request, and `destroy()` once before unloading.', 'MCQ_SINGLE', 'EASY', 5, 'Java,Quiz,Servlets', TRUE, 1),
(2016, 'RequestDispatcher.forward vs sendRedirect', 'Which difference between `RequestDispatcher.forward()` and `HttpServletResponse.sendRedirect()` is correct?', '`forward()` runs server-side keeping the same request attributes and browser URL; `sendRedirect()` issues a 302 client-side round trip.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,Servlets', TRUE, 1),
(2017, 'Thread-Safe Singleton with volatile', 'Why is `volatile` required on the instance field in Double-Checked Locking Singleton in Java?', '`volatile` prevents instruction reordering during object construction so threads never observe a partially initialized instance.', 'MCQ_SINGLE', 'HARD', 5, 'Java,Quiz,DesignPatterns', TRUE, 1),
(2018, 'Factory vs Builder Design Pattern', 'When should you choose the Builder pattern over the Factory pattern in Java?', 'Use Builder to construct complex objects step-by-step with many optional fields; use Factory to decouple concrete subtype instantiation.', 'MCQ_SINGLE', 'MEDIUM', 5, 'Java,Quiz,DesignPatterns', TRUE, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), explanation=VALUES(explanation), question_type=VALUES(question_type), difficulty=VALUES(difficulty), marks=VALUES(marks), tags=VALUES(tags), is_active=TRUE;

INSERT INTO question_options (id, question_id, option_label, option_text, is_correct, order_index) VALUES
(6001, 2001, 'A', 'String', FALSE, 1), (6002, 2001, 'B', 'StringBuilder', FALSE, 2), (6003, 2001, 'C', 'StringBuffer', TRUE, 3), (6004, 2001, 'D', 'CharSequence', FALSE, 4),
(6005, 2002, 'A', 'true and false', TRUE, 1), (6006, 2002, 'B', 'true and true', FALSE, 2), (6007, 2002, 'C', 'false and false', FALSE, 3), (6008, 2002, 'D', 'Compilation error', FALSE, 4),
(6009, 2003, 'A', 'The compiler randomly picks one implementation', FALSE, 1), (6010, 2003, 'B', 'Override the method in the class and optionally delegate via InterfaceName.super.method()', TRUE, 2), (6011, 2003, 'C', 'Multiple interface inheritance is forbidden for default methods', FALSE, 3), (6012, 2003, 'D', 'Mark the class as abstract', FALSE, 4),
(6013, 2004, 'A', 'Forces every method to be final', FALSE, 1), (6014, 2004, 'B', 'Contains zero methods and communicates metadata/capability to the JVM or compiler', TRUE, 2), (6015, 2004, 'C', 'Automatically optimizes garbage collection', FALSE, 3), (6016, 2004, 'D', 'Allows instantiating interfaces directly', FALSE, 4),
(6017, 2005, 'A', 'CopyOnWriteArrayList iterator', FALSE, 1), (6018, 2005, 'B', 'ConcurrentHashMap keySet iterator', FALSE, 2), (6019, 2005, 'C', 'ArrayList iterator (fail-fast)', TRUE, 3), (6020, 2005, 'D', 'BlockingQueue iterator', FALSE, 4),
(6021, 2006, 'A', 'TreeSet converts null into 0 automatically', FALSE, 1), (6022, 2006, 'B', 'It compares elements to maintain sorted order, throwing NullPointerException on null', TRUE, 2), (6023, 2006, 'C', 'TreeSet only stores primitive values', FALSE, 3), (6024, 2006, 'D', 'HashSet throws the exception instead', FALSE, 4),
(6025, 2007, 'A', 'Serializable', FALSE, 1), (6026, 2007, 'B', 'AutoCloseable', TRUE, 2), (6027, 2007, 'C', 'Cloneable', FALSE, 3), (6028, 2007, 'D', 'Iterable', FALSE, 4),
(6029, 2008, 'A', 'Checked exceptions must be handled/declared with throws; RuntimeExceptions are unchecked', TRUE, 1), (6030, 2008, 'B', 'Unchecked exceptions cannot be caught in a try-catch block', FALSE, 2), (6031, 2008, 'C', 'NullPointerException is a checked exception', FALSE, 3), (6032, 2008, 'D', 'Error subclasses must always be caught', FALSE, 4),
(6033, 2009, 'A', 'List<T>', FALSE, 1), (6034, 2009, 'B', 'Map<Boolean, List<T>>', TRUE, 2), (6035, 2009, 'C', 'Set<T>', FALSE, 3), (6036, 2009, 'D', 'Optional<List<T>>', FALSE, 4),
(6037, 2010, 'A', 'Immediately when .filter() is called', FALSE, 1), (6038, 2010, 'B', 'Only when a terminal operation like collect() or count() is invoked', TRUE, 2), (6039, 2010, 'C', 'At compile time inside javac', FALSE, 3), (6040, 2010, 'D', 'Inside the garbage collector thread', FALSE, 4),
(6041, 2011, 'A', 'Thread class cannot define run()', FALSE, 1), (6042, 2011, 'B', 'Runnable leaves your class free to extend another class and integrates cleanly with thread pools', TRUE, 2), (6043, 2011, 'C', 'Runnable runs synchronously without spawning threads', FALSE, 3), (6044, 2011, 'D', 'Thread extends Serializable by default', FALSE, 4),
(6045, 2012, 'A', 'Stack memory', FALSE, 1), (6046, 2012, 'B', 'Metaspace', TRUE, 2), (6047, 2012, 'C', 'Eden Generation', FALSE, 3), (6048, 2012, 'D', 'Program Counter Register', FALSE, 4),
(6049, 2013, 'A', 'It avoids creating a Connection object', FALSE, 1), (6050, 2013, 'B', 'It pre-compiles parameterized SQL and prevents SQL injection', TRUE, 2), (6051, 2013, 'C', 'It skips ResultSet fetching entirely', FALSE, 3), (6052, 2013, 'D', 'Statement does not support SELECT queries', FALSE, 4),
(6053, 2014, 'A', 'conn.setReadOnly(true)', FALSE, 1), (6054, 2014, 'B', 'conn.setAutoCommit(false)', TRUE, 2), (6055, 2014, 'C', 'stmt.executeBatchOnly(true)', FALSE, 3), (6056, 2014, 'D', 'ResultSet.TYPE_SCROLL_INSENSITIVE', FALSE, 4),
(6057, 2015, 'A', 'service() -> init() -> destroy()', FALSE, 1), (6058, 2015, 'B', 'init() -> service() -> destroy()', TRUE, 2), (6059, 2015, 'C', 'start() -> run() -> stop()', FALSE, 3), (6060, 2015, 'D', 'doGet() -> init() -> close()', FALSE, 4),
(6061, 2016, 'A', 'forward() is server-side and preserves the original request; sendRedirect() sends a 302 client redirect', TRUE, 1), (6062, 2016, 'B', 'sendRedirect() keeps all request attributes intact', FALSE, 2), (6063, 2016, 'C', 'forward() changes the browser address bar to external domains', FALSE, 3), (6064, 2016, 'D', 'Both execute identically on the client browser', FALSE, 4),
(6065, 2017, 'A', 'It marks the constructor as synchronized', FALSE, 1), (6066, 2017, 'B', 'It prevents instruction reordering during object initialization', TRUE, 2), (6067, 2017, 'C', 'It caches the Singleton inside Metaspace', FALSE, 3), (6068, 2017, 'D', 'It allows reflection to bypass private constructors', FALSE, 4),
(6069, 2018, 'A', 'Use Builder for step-by-step construction with optional fields; use Factory to encapsulate subtype instantiation', TRUE, 1), (6070, 2018, 'B', 'Builder only works on interfaces', FALSE, 2), (6071, 2018, 'C', 'Factory always returns mutable Collections', FALSE, 3), (6072, 2018, 'D', 'Builder replaces OOP inheritance entirely', FALSE, 4)
ON DUPLICATE KEY UPDATE option_label=VALUES(option_label), option_text=VALUES(option_text), is_correct=VALUES(is_correct);

INSERT IGNORE INTO assignment_questions (section_id, question_id, order_index) VALUES
(1011, 2001, 7), (1011, 2002, 8), (1011, 2003, 9), (1011, 2004, 10),
(1012, 2005, 7), (1012, 2006, 8), (1012, 2007, 9), (1012, 2008, 10),
(1013, 2009, 7), (1013, 2010, 8),
(1014, 2011, 7), (1014, 2012, 8),
(1015, 2013, 1), (1015, 2014, 2), (1015, 2015, 3), (1015, 2016, 4), (1015, 2017, 5), (1015, 2018, 6);

-- =============================================================================
-- PART C: EXPAND ASSIGNMENT 2 (JAVA CODING SCENARIOS) TO 18 SCENARIOS (240 MARKS)
-- =============================================================================
UPDATE assignments SET total_marks = 240 WHERE id = 2;

INSERT INTO questions (id, title, description, explanation, question_type, difficulty, marks, tags, is_active, current_version) VALUES
(2019, 'First Non-Repeating Word in Log Line', 'Given a sentence of space-separated lowercase words, print the first word that appears only once. Print NONE if every word repeats.', 'Count frequencies using a LinkedHashMap to preserve insertion order, then return the first word with count 1.', 'CODING', 'MEDIUM', 15, 'Java,Strings,HashMap', TRUE, 1),
(2020, 'Clean Whitespace & Title Case Formatter', 'Given a messy string with extra leading, trailing, and middle spaces, collapse spaces to single spaces and capitalize the first character of each word while lowercasing the rest.', 'Trim and split on \\s+, then capitalize index 0 and lowercase remaining characters per word.', 'CODING', 'EASY', 15, 'Java,Strings,Formatting', TRUE, 1),
(2021, 'Top K Frequent Error Codes', 'Given N error code integers and an integer K, print the K most frequent error codes separated by spaces (break ties by smaller numeric code first).', 'Frequency map + custom Comparator sorting by (-freq, code).', 'CODING', 'MEDIUM', 15, 'Java,Collections,Comparator', TRUE, 1),
(2022, 'Merge Two Sorted Score Lists', 'Given two sorted ascending integer arrays of sizes N and M, merge them into a single sorted ascending list preserving duplicates.', 'Two-pointer linear merge in O(N + M) without re-sorting.', 'CODING', 'EASY', 15, 'Java,Collections,TwoPointers', TRUE, 1),
(2023, 'Minimum Concurrent Meeting Rooms / Platforms', 'Given N train arrival times and N departure times (integers in HHMM 24h format), compute the minimum platforms needed so no train waits.', 'Sort arrival and departure arrays independently and sweep with two pointers.', 'CODING', 'HARD', 15, 'Java,Algorithms,Greedy', TRUE, 1),
(2024, 'Matrix Boundary Sum', 'Given an R x C integer matrix, calculate and print the sum of all boundary elements (first row, last row, first column, last column without double-counting corners).', 'Sum elements where i == 0 || i == R-1 || j == 0 || j == C-1.', 'CODING', 'MEDIUM', 15, 'Java,Matrix,Algorithms', TRUE, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), difficulty=VALUES(difficulty), marks=VALUES(marks), is_active=TRUE;

INSERT INTO coding_problems (id, question_id, problem_statement, input_format, output_format, constraints, starter_code_java, starter_code_python, starter_code_js, time_limit_ms, memory_limit_mb) VALUES
(2019, 2019, 'Given a line of space-separated words, print the first word that occurs exactly once, or NONE if none exists.', 'A single line containing space-separated words.', 'First unique word or NONE.', '1 <= words <= 10^4', 'import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String line = sc.nextLine().trim();\n        // Use LinkedHashMap<String, Integer> to find first word with count 1\n    }\n}', 'words = input().strip().split()\nfrom collections import Counter\nc = Counter(words)\nprint(next((w for w in words if c[w] == 1), "NONE"))', '', 2000, 256),
(2020, 2020, 'Normalize extra whitespace in the given string and convert each word to Title Case (First letter uppercase, rest lowercase).', 'Single line string possibly with extra spaces.', 'Normalized Title Case string.', '1 <= length <= 10^4', 'import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        // Split on "\\s+" and capitalize each token\n    }\n}', 'words = input().strip().split()\nprint(" ".join(w.capitalize() for w in words))', '', 2000, 256),
(2021, 2021, 'Given N integer codes followed by K, print the K most frequent codes ordered by highest frequency (ties broken by smaller code).', 'Line 1: N K. Line 2: N space-separated integers.', 'K space-separated integers.', '1 <= K <= N <= 10^4', 'import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        // Read n ints, count frequency, sort keys cleanly\n    }\n}', 'import sys\nfrom collections import Counter\ndata = list(map(int, sys.stdin.read().split()))\nn, k = data[0], data[1]\nc = Counter(data[2:2+n])\nres = [x[0] for x in sorted(c.items(), key=lambda p: (-p[1], p[0]))[:k]]\nprint(*res)', '', 2000, 256),
(2022, 2022, 'Given two sorted ascending integer arrays of size N and M, print their merged sorted ascending elements separated by spaces.', 'Line 1: N M. Line 2: N sorted ints. Line 3: M sorted ints.', 'Merged sorted integers separated by spaces.', '0 <= N, M <= 10^4', 'import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        // Two-pointer merge\n    }\n}', 'import sys\ndata = list(map(int, sys.stdin.read().split()))\nn, m = data[0], data[1]\na, b = data[2:2+n], data[2+n:2+n+m]\nprint(*sorted(a + b))', '', 2000, 256),
(2023, 2023, 'Given N arrival times and N departure times, find the minimum number of platforms required simultaneously.', 'Line 1: N. Line 2: N arrival times. Line 3: N departure times.', 'Single integer: minimum platforms required.', '1 <= N <= 10^4', 'import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Sort arrivals & departures and sweep with two pointers\n    }\n}', 'import sys\ndata = list(map(int, sys.stdin.read().split()))\nn = data[0]\narr = sorted(data[1:1+n])\ndep = sorted(data[1+n:1+2*n])\ni = j = cur = ans = 0\nwhile i < n:\n    if arr[i] <= dep[j]:\n        cur += 1; ans = max(ans, cur); i += 1\n    else:\n        cur -= 1; j += 1\nprint(ans)', '', 2000, 256),
(2024, 2024, 'Given an R x C integer matrix, print the sum of all elements located along its outer boundary.', 'Line 1: R C. Next R lines: C integers per row.', 'Integer sum of boundary elements.', '1 <= R, C <= 500', 'import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt(), c = sc.nextInt();\n        // Sum cells on first/last row or first/last column\n    }\n}', 'import sys\ndata = list(map(int, sys.stdin.read().split()))\nr, c = data[0], data[1]\nidx, total = 2, 0\nfor i in range(r):\n    for j in range(c):\n        if i == 0 or i == r - 1 or j == 0 or j == c - 1:\n            total += data[idx]\n        idx += 1\nprint(total)', '', 2000, 256)
ON DUPLICATE KEY UPDATE problem_statement=VALUES(problem_statement), input_format=VALUES(input_format), output_format=VALUES(output_format), starter_code_java=VALUES(starter_code_java), starter_code_python=VALUES(starter_code_python);

INSERT INTO test_cases (id, coding_problem_id, input_data, expected_output, is_hidden, order_index) VALUES
(4001, 2019, 'error warn error info warn', 'info', FALSE, 1),
(4002, 2019, 'java spring java spring', 'NONE', FALSE, 2),
(4003, 2019, 'alpha beta gamma beta alpha', 'gamma', TRUE, 3),
(4004, 2020, '  hello   WORLD   from   java ', 'Hello World From Java', FALSE, 1),
(4005, 2020, 'skillX   PORTAL', 'Skillx Portal', FALSE, 2),
(4006, 2020, '  single ', 'Single', TRUE, 3),
(4007, 2021, '6 2\n500 404 500 401 404 500', '500 404', FALSE, 1),
(4008, 2021, '5 2\n3 1 2 1 2', '1 2', FALSE, 2),
(4009, 2021, '4 1\n10 20 10 30', '10', TRUE, 3),
(4010, 2022, '3 3\n1 3 5\n2 4 6', '1 2 3 4 5 6', FALSE, 1),
(4011, 2022, '2 3\n10 20\n5 10 30', '5 10 10 20 30', FALSE, 2),
(4012, 2022, '1 2\n7\n1 9', '1 7 9', TRUE, 3),
(4013, 2023, '3\n900 940 950\n910 1200 1120', '2', FALSE, 1),
(4014, 2023, '3\n900 1100 1235\n1000 1200 1240', '1', FALSE, 2),
(4015, 2023, '4\n100 110 120 130\n200 210 220 230', '4', TRUE, 3),
(4016, 2024, '3 3\n1 2 3\n4 5 6\n7 8 9', '40', FALSE, 1),
(4017, 2024, '2 3\n10 20 30\n40 50 60', '210', FALSE, 2),
(4018, 2024, '1 4\n5 5 5 5', '20', TRUE, 3)
ON DUPLICATE KEY UPDATE input_data=VALUES(input_data), expected_output=VALUES(expected_output), is_hidden=VALUES(is_hidden);

INSERT IGNORE INTO assignment_questions (section_id, question_id, order_index) VALUES
(1021, 2019, 5), (1021, 2020, 6),
(1022, 2021, 5), (1022, 2022, 6),
(1023, 2023, 5), (1023, 2024, 6);

-- =============================================================================
-- PART D: EXPAND ASSIGNMENT 10 (PYTHON & DJANGO LAB) TO 16 PROBLEMS (190 MARKS)
-- =============================================================================
UPDATE assignments SET total_marks = 190 WHERE id = 10;

INSERT INTO questions (id, title, description, explanation, question_type, difficulty, marks, tags, is_active, current_version) VALUES
(2025, 'Python Set Intersection & Sorted Output', 'Given two space-separated integer lists on two lines, print their sorted unique common elements separated by spaces, or EMPTY if none.', 'Use set(a) & set(b) and sorted().', 'CODING', 'EASY', 10, 'Python,Sets', TRUE, 1),
(2026, 'Dictionary Key Inversion & Collision Grouping', 'Given N key-value string pairs, group keys by their values sorted alphabetically and print "<value>: <comma-joined sorted keys>" per value sorted alphabetically.', 'Use defaultdict(list) to group keys by value.', 'CODING', 'MEDIUM', 10, 'Python,Dict', TRUE, 1),
(2027, 'Nth Fibonacci Using Memoized Recursion', 'Given integer N (0 <= N <= 40), compute the Nth Fibonacci number using memoization (`functools.lru_cache`).', 'Use @lru_cache(maxsize=None) or iterative DP.', 'CODING', 'EASY', 10, 'Python,Decorators,DP', TRUE, 1),
(2028, 'Custom Multi-Key Record Sort', 'Given N student rows ("name score age"), sort students by score descending, then age ascending, then name alphabetically, and print sorted names one per line.', 'Sort with key=lambda x: (-x[1], x[2], x[0]).', 'CODING', 'MEDIUM', 10, 'Python,Sorting', TRUE, 1),
(2029, 'REST URL Query Parameter Extractor', 'Given a query string like "page=2&limit=20&sort=asc", parse and print each key=value sorted alphabetically by key, one per line.', 'Split on "&" then "=", sort by key.', 'CODING', 'EASY', 10, 'Python,Django,REST', TRUE, 1),
(2030, 'API Rate Limiter Sliding Window Check', 'Given window size W, max requests K, and N ascending integer timestamps, print "ALLOWED" or "BLOCKED" for each timestamp based on whether fewer than K requests occurred in [t - W + 1, t].', 'Maintain a deque of allowed timestamps inside the window.', 'CODING', 'HARD', 15, 'Python,Backend,Django', TRUE, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), difficulty=VALUES(difficulty), marks=VALUES(marks), is_active=TRUE;

INSERT INTO coding_problems (id, question_id, problem_statement, input_format, output_format, constraints, starter_code_java, starter_code_python, starter_code_js, time_limit_ms, memory_limit_mb) VALUES
(2025, 2025, 'Read two lines of space-separated integers and print sorted common elements or EMPTY.', 'Two lines of integers.', 'Sorted common integers or EMPTY.', '1 <= len <= 10^4', '', 'a = set(map(int, input().split()))\nb = set(map(int, input().split()))\ncommon = sorted(a & b)\nprint(*common) if common else print("EMPTY")', '', 2000, 256),
(2026, 2026, 'Given N pairs of key value, group keys by value sorted alphabetically.', 'Line 1: N. Next N lines: key value.', 'value: k1,k2 sorted alphabetically.', '1 <= N <= 500', '', 'from collections import defaultdict\nn = int(input())\ng = defaultdict(list)\nfor _ in range(n):\n    k, v = input().split()\n    g[v].append(k)\nfor v in sorted(g):\n    print(f"{v}: {\',\'.join(sorted(g[v]))}")', '', 2000, 256),
(2027, 2027, 'Given N (0 <= N <= 40), compute Fibonacci(N) cleanly.', 'Single integer N.', 'Single integer Fibonacci(N).', '0 <= N <= 40', '', 'from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(int(input())))', '', 2000, 256),
(2028, 2028, 'Sort N student records (name score age) by highest score, then lowest age, then alphabetical name.', 'Line 1: N. Next N lines: name score age.', 'Sorted names one per line.', '1 <= N <= 1000', '', 'n = int(input())\nrows = []\nfor _ in range(n):\n    name, s, a = input().split()\n    rows.append((name, int(s), int(a)))\nrows.sort(key=lambda r: (-r[1], r[2], r[0]))\nfor r in rows:\n    print(r[0])', '', 2000, 256),
(2029, 2029, 'Parse URL query parameters and print sorted key=value pairs line by line.', 'Single query string without leading ?.', 'Sorted key=value lines.', '1 <= pairs <= 50', '', 'q = input().strip()\npairs = [p.split("=", 1) for p in q.split("&") if "=" in p]\nfor k, v in sorted(pairs, key=lambda x: x[0]):\n    print(f"{k}={v}")', '', 2000, 256),
(2030, 2030, 'Simulate sliding window API rate limiter (window W, limit K) over N request timestamps.', 'Line 1: W K N. Line 2: N timestamps.', 'Print ALLOWED or BLOCKED per timestamp on new lines.', '1 <= W <= 10^5, 1 <= K <= 100', '', 'from collections import deque\nimport sys\ndata = list(map(int, sys.stdin.read().split()))\nw, k, n = data[0], data[1], data[2]\nq = deque()\nfor t in data[3:3+n]:\n    while q and q[0] <= t - w:\n        q.popleft()\n    if len(q) < k:\n        q.append(t)\n        print("ALLOWED")\n    else:\n        print("BLOCKED")', '', 2000, 256)
ON DUPLICATE KEY UPDATE problem_statement=VALUES(problem_statement), input_format=VALUES(input_format), output_format=VALUES(output_format), starter_code_python=VALUES(starter_code_python);

INSERT INTO test_cases (id, coding_problem_id, input_data, expected_output, is_hidden, order_index) VALUES
(4025, 2025, '1 2 3 4\n3 4 5 6', '3 4', FALSE, 1),
(4026, 2025, '1 2\n3 4', 'EMPTY', FALSE, 2),
(4027, 2025, '5 5 1\n1 5 5', '1 5', TRUE, 3),
(4028, 2026, '3\na dev\nb ops\nc dev', 'dev: a,c\nops: b', FALSE, 1),
(4029, 2026, '2\nx lead\ny lead', 'lead: x,y', FALSE, 2),
(4030, 2027, '10', '55', FALSE, 1),
(4031, 2027, '0', '0', FALSE, 2),
(4032, 2027, '20', '6765', TRUE, 3),
(4033, 2028, '3\nRiya 90 21\nAman 90 20\nZoya 95 22', 'Zoya\nAman\nRiya', FALSE, 1),
(4034, 2028, '2\nBob 80 20\nAlice 80 20', 'Alice\nBob', FALSE, 2),
(4035, 2029, 'sort=asc&limit=20&page=1', 'limit=20\npage=1\nsort=asc', FALSE, 1),
(4036, 2029, 'token=abc&env=prod', 'env=prod\ntoken=abc', FALSE, 2),
(4037, 2030, '10 2 4\n1 5 8 12', 'ALLOWED\nALLOWED\nBLOCKED\nALLOWED', FALSE, 1),
(4038, 2030, '5 1 3\n1 4 6', 'ALLOWED\nBLOCKED\nALLOWED', FALSE, 2)
ON DUPLICATE KEY UPDATE input_data=VALUES(input_data), expected_output=VALUES(expected_output), is_hidden=VALUES(is_hidden);

INSERT IGNORE INTO assignment_questions (section_id, question_id, order_index) VALUES
(101, 2025, 5), (101, 2026, 6),
(102, 2027, 4), (102, 2028, 5),
(103, 2029, 4), (103, 2030, 5);

-- =============================================================================
-- PART E: NEW ASSIGNMENT 11 - DATA SCIENCE & AI LAB (22 QUESTIONS, 220 MARKS)
-- =============================================================================
INSERT INTO assignments (id, title, description, difficulty, total_marks, time_limit_minutes, is_published, is_deleted) VALUES
(11, 'Data Science & AI Lab', 'Applied Data Science lab covering Python NumPy vector math, Pandas EDA, Statistics, SQL Analytics, and Machine Learning interview questions.', 'INTERMEDIATE', 220, 120, TRUE, FALSE)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), difficulty=VALUES(difficulty), total_marks=VALUES(total_marks), is_published=TRUE, is_deleted=FALSE;

INSERT INTO assignment_sections (id, assignment_id, section_number, topic_name, title, description, order_index) VALUES
(1101, 11, 1, 'Python Data & Vector Math', 'Python for Data Science & NumPy', 'Statistical aggregations, normalization, vector dot products & classification metrics in Python 3', 1),
(1102, 11, 2, 'Pandas, Statistics & EDA', 'Pandas, Hypothesis Testing & EDA', 'loc vs iloc, missing data, GroupBy, IQR outliers, p-values and feature encoding', 2),
(1103, 11, 3, 'Machine Learning & AI', 'Machine Learning, SQL & Deep Learning', 'Bias-variance, regularization, precision/recall, ensemble methods and neural networks', 3)
ON DUPLICATE KEY UPDATE topic_name=VALUES(topic_name), title=VALUES(title), description=VALUES(description), section_number=VALUES(section_number);

-- 6 Python Data Science Coding Problems (2031..2036)
INSERT INTO questions (id, title, description, explanation, question_type, difficulty, marks, tags, is_active, current_version) VALUES
(2031, 'Mean & Population Standard Deviation', 'Given N floating-point numbers, calculate and print Mean on line 1 and Population Standard Deviation on line 2, each formatted to 2 decimal places.', 'Mean = sum(x)/n; std = sqrt(sum((x - mean)^2)/n).', 'CODING', 'EASY', 15, 'DataScience,Python,Statistics', TRUE, 1),
(2032, 'Min-Max Feature Scaling (0 to 1)', 'Given N numbers representing a feature column, normalize every value into [0, 1] using (x - min) / (max - min) formatted to 2 decimal places. If max == min, print 0.00 for all elements.', 'Essential preprocessing step before distance-based ML models like KNN and SVM.', 'CODING', 'EASY', 15, 'DataScience,Python,ML', TRUE, 1),
(2033, 'Vector Dot Product & Cosine Similarity', 'Given two N-dimensional vectors A and B, compute and print their Cosine Similarity (A . B) / (||A|| * ||B||) formatted to 4 decimal places. Print 0.0000 if either norm is 0.', 'Core NLP embedding and recommendation similarity metric.', 'CODING', 'MEDIUM', 20, 'DataScience,NumPy,LinearAlgebra', TRUE, 1),
(2034, 'Missing Value Mean Imputation', 'Given N numeric dataset values where missing entries are marked as -1, compute the mean of all non-missing values (>= 0), replace each -1 with that mean, and print the imputed values formatted to 2 decimal places.', 'Standard DataFrame fillna(mean) preprocessing simulation.', 'CODING', 'EASY', 15, 'DataScience,Pandas,DataCleaning', TRUE, 1),
(2035, 'Confusion Matrix Accuracy & F1 Score', 'Given four integers TP FP FN TN from a binary classifier evaluation, print Accuracy and F1-Score formatted to 2 decimal places on two lines.', 'Accuracy=(TP+TN)/Total; Precision=TP/(TP+FP); Recall=TP/(TP+FN); F1=2*P*R/(P+R).', 'CODING', 'MEDIUM', 20, 'DataScience,ML,Metrics', TRUE, 1),
(2036, 'Outlier Count Using IQR Rule', 'Given an integer array of size N, compute Q1 (median of lower half), Q3 (median of upper half), IQR = Q3 - Q1, and count how many values lie outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR]. Print the outlier count.', 'Standard Tukey fence outlier detection used in exploratory data analysis.', 'CODING', 'HARD', 20, 'DataScience,Statistics,EDA', TRUE, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), difficulty=VALUES(difficulty), marks=VALUES(marks), is_active=TRUE;

INSERT INTO coding_problems (id, question_id, problem_statement, input_format, output_format, constraints, starter_code_java, starter_code_python, starter_code_js, time_limit_ms, memory_limit_mb) VALUES
(2031, 2031, 'Compute Mean and Population Standard Deviation of N numbers formatted to 2 decimals.', 'Line 1: N. Line 2: N numbers.', 'Line 1: Mean (%.2f). Line 2: Pop StdDev (%.2f).', '1 <= N <= 10^4', '', 'import math, sys\ndata = list(map(float, sys.stdin.read().split()))\nn = int(data[0])\narr = data[1:1+n]\nmean = sum(arr) / n\nstd = math.sqrt(sum((x - mean) ** 2 for x in arr) / n)\nprint(f"{mean:.2f}")\nprint(f"{std:.2f}")', '', 2000, 256),
(2032, 2032, 'Normalize N numeric values to [0, 1] using Min-Max Scaling formatted to 2 decimals separated by spaces.', 'Line 1: N. Line 2: N floats.', 'Space-separated normalized values (%.2f).', '1 <= N <= 10^4', '', 'import sys\ndata = list(map(float, sys.stdin.read().split()))\nn = int(data[0])\narr = data[1:1+n]\nmn, mx = min(arr), max(arr)\nres = ["0.00" if mx == mn else f"{(x - mn)/(mx - mn):.2f}" for x in arr]\nprint(" ".join(res))', '', 2000, 256),
(2033, 2033, 'Compute Cosine Similarity of two N-D vectors formatted to 4 decimal places.', 'Line 1: N. Line 2: N floats for A. Line 3: N floats for B.', 'Cosine similarity rounded to 4 decimals.', '1 <= N <= 10^4', '', 'import math, sys\ndata = list(map(float, sys.stdin.read().split()))\nn = int(data[0])\na, b = data[1:1+n], data[1+n:1+2*n]\ndot = sum(x * y for x, y in zip(a, b))\nna = math.sqrt(sum(x * x for x in a))\nnb = math.sqrt(sum(y * y for y in b))\nprint(f"{(dot / (na * nb)):.4f}" if na > 0 and nb > 0 else "0.0000")', '', 2000, 256),
(2034, 2034, 'Replace missing values (-1) with the mean of valid entries (>= 0) and print values rounded to 2 decimals.', 'Line 1: N. Line 2: N numbers (-1 means missing).', 'Space-separated imputed numbers (%.2f).', '1 <= N <= 10^4', '', 'import sys\ndata = list(map(float, sys.stdin.read().split()))\nn = int(data[0])\narr = data[1:1+n]\nvalid = [x for x in arr if x != -1]\nmean = sum(valid) / len(valid) if valid else 0.0\nprint(" ".join(f"{(mean if x == -1 else x):.2f}" for x in arr))', '', 2000, 256),
(2035, 2035, 'Given TP, FP, FN, TN, print Classification Accuracy and F1-Score formatted to 2 decimal places.', 'Four space-separated integers: TP FP FN TN.', 'Line 1: Accuracy (%.2f). Line 2: F1-Score (%.2f).', 'TP + FP + FN + TN > 0', '', 'tp, fp, fn, tn = map(int, input().split())\nacc = (tp + tn) / (tp + fp + fn + tn)\ndenom = (2 * tp + fp + fn)\nf1 = (2 * tp / denom) if denom > 0 else 0.0\nprint(f"{acc:.2f}")\nprint(f"{f1:.2f}")', '', 2000, 256),
(2036, 2036, 'Count statistical outliers outside [Q1 - 1.5 * IQR, Q3 + 1.5 * IQR] for sorted halves median.', 'Line 1: N. Line 2: N numbers.', 'Integer count of outliers.', '4 <= N <= 10^4', '', 'import sys\n\ndef median(s):\n    m = len(s)\n    return s[m//2] if m % 2 == 1 else (s[m//2 - 1] + s[m//2]) / 2.0\n\ndata = list(map(float, sys.stdin.read().split()))\nn = int(data[0])\narr = sorted(data[1:1+n])\nmid = n // 2\nq1 = median(arr[:mid])\nq3 = median(arr[mid:] if n % 2 == 0 else arr[mid+1:])\niqr = q3 - q1\nlo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr\nprint(sum(1 for x in arr if x < lo or x > hi))', '', 2000, 256)
ON DUPLICATE KEY UPDATE problem_statement=VALUES(problem_statement), input_format=VALUES(input_format), output_format=VALUES(output_format), starter_code_python=VALUES(starter_code_python);

INSERT INTO test_cases (id, coding_problem_id, input_data, expected_output, is_hidden, order_index) VALUES
(4049, 2031, '4\n2 4 4 4', '3.50\n0.87', FALSE, 1),
(4050, 2031, '5\n10 20 30 40 50', '30.00\n14.14', FALSE, 2),
(4051, 2031, '2\n5 5', '5.00\n0.00', TRUE, 3),
(4052, 2032, '4\n10 20 30 50', '0.00 0.25 0.50 1.00', FALSE, 1),
(4053, 2032, '3\n7 7 7', '0.00 0.00 0.00', FALSE, 2),
(4054, 2033, '3\n1 0 1\n1 1 0', '0.5000', FALSE, 1),
(4055, 2033, '2\n3 4\n6 8', '1.0000', FALSE, 2),
(4056, 2033, '2\n1 0\n0 1', '0.0000', TRUE, 3),
(4057, 2034, '4\n10 -1 20 30', '10.00 20.00 20.00 30.00', FALSE, 1),
(4058, 2034, '3\n-1 5 15', '10.00 5.00 15.00', FALSE, 2),
(4059, 2035, '40 10 10 40', '0.80\n0.80', FALSE, 1),
(4060, 2035, '50 0 0 50', '1.00\n1.00', FALSE, 2),
(4061, 2036, '7\n10 12 14 15 16 18 100', '1', FALSE, 1),
(4062, 2036, '6\n1 2 3 4 5 6', '0', FALSE, 2)
ON DUPLICATE KEY UPDATE input_data=VALUES(input_data), expected_output=VALUES(expected_output), is_hidden=VALUES(is_hidden);

-- 16 Data Science & AI MCQs (2037..2052)
INSERT INTO questions (id, title, description, explanation, question_type, difficulty, marks, tags, is_active, current_version) VALUES
(2037, 'Pandas loc vs iloc Indexing', 'What is the key difference between `df.loc[]` and `df.iloc[]` in Pandas?', '`loc` accesses rows/columns by labels (inclusive slice end); `iloc` accesses strictly by 0-based integer positions (exclusive slice end).', 'MCQ_SINGLE', 'EASY', 5, 'DataScience,Pandas,Quiz', TRUE, 1),
(2038, 'Handling Missing Data in DataFrames', 'Which Pandas method drops rows only if ALL columns in that row contain `NaN`?', '`df.dropna(how="all")` removes only completely empty rows rather than dropping rows with a single missing cell.', 'MCQ_SINGLE', 'EASY', 5, 'DataScience,Pandas,Quiz', TRUE, 1),
(2039, 'NumPy Broadcasting Compatibility', 'Can NumPy add a `(4, 3)` matrix and a `(3,)` 1D array without creating an explicit loop?', 'Yes, NumPy prepends size 1 to the smaller shape `(1, 3)` and broadcasts along rows across `(4, 3)`.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,NumPy,Quiz', TRUE, 1),
(2040, 'Mean vs Median Under Skewness', 'Why is the Median preferred over the Mean for summarizing highly right-skewed income datasets?', 'Extreme high outliers pull the Mean sharply upward, whereas Median remains robust to outliers.', 'MCQ_SINGLE', 'EASY', 5, 'DataScience,Statistics,Quiz', TRUE, 1),
(2041, 'Interpreting Statistical p-value', 'In hypothesis testing with significance threshold alpha = 0.05, a computed `p-value = 0.012` means:', 'Since p < 0.05, we reject the null hypothesis H0 at the 5% significance level.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,Statistics,Quiz', TRUE, 1),
(2042, 'Type I vs Type II Error', 'Predicting a healthy patient as having a disease (false alarm) corresponds to which statistical error?', 'Rejecting a true null hypothesis is a False Positive (Type I Error).', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,Statistics,Quiz', TRUE, 1),
(2043, 'One-Hot vs Label Encoding', 'Why should nominal unordered categories (e.g., `City = ["Delhi", "Mumbai", "Pune"]`) be One-Hot encoded rather than Label encoded for Linear Regression?', 'Label encoding assigns artificial integers (0, 1, 2) implying false numeric ordering and distance.', 'MCQ_SINGLE', 'EASY', 5, 'DataScience,EDA,Quiz', TRUE, 1),
(2044, 'Preventing Train-Test Data Leakage', 'When applying `StandardScaler` in Scikit-Learn, what is the correct fit/transform order?', 'Call `fit_transform` strictly on training features (`X_train`), and `transform` only on validation/test features (`X_test`).', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,EDA,Quiz', TRUE, 1),
(2045, 'Bias-Variance Tradeoff Diagnosis', 'A model achieves 99% accuracy on training data but only 62% on validation data. What does this indicate?', 'High variance / overfitting: the model memorized training noise and fails to generalize.', 'MCQ_SINGLE', 'EASY', 5, 'DataScience,ML,Quiz', TRUE, 1),
(2046, 'L1 (Lasso) vs L2 (Ridge) Regularization', 'Which regularization penalty encourages exact feature sparsity by shrinking some model weights to zero?', 'L1 (Lasso) penalty adds `lambda * sum(|w|)` producing sparse weights useful for feature selection.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,ML,Quiz', TRUE, 1),
(2047, 'Precision vs Recall in Fraud / Cancer Detection', 'When missing an actual fraud or cancer case carries severe cost, which metric should you prioritize maximizing?', 'Recall (`TP / (TP + FN)`) measures the fraction of actual positive cases successfully caught.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,ML,Quiz', TRUE, 1),
(2048, 'Random Forest vs Gradient Boosting', 'How does Random Forest primarily reduce variance compared to a single Decision Tree?', 'Random Forest uses Bagging (parallel bootstrap samples + random feature subsets) and averages predictions.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,ML,Quiz', TRUE, 1),
(2049, 'Choosing K in K-Means Clustering', 'Which heuristic plots Within-Cluster Sum of Squares (WCSS / inertia) against K to choose cluster count?', 'The Elbow Method identifies where inertia reduction flattens as K increases.', 'MCQ_SINGLE', 'EASY', 5, 'DataScience,ML,Quiz', TRUE, 1),
(2050, 'SQL Window Ranking Functions', 'Given salaries `[900, 900, 800]`, what ranks does `DENSE_RANK()` assign?', '`DENSE_RANK()` assigns consecutive ranks without gaps: `1, 1, 2` (unlike `RANK()` which gives `1, 1, 3`).', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,SQL,Quiz', TRUE, 1),
(2051, 'ReLU Activation & Vanishing Gradient', 'Why did ReLU (`max(0, x)`) largely replace Sigmoid in hidden layers of deep neural networks?', 'ReLU gradient is 1 for positive inputs, preventing gradients from shrinking near zero across deep layers.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,DeepLearning,Quiz', TRUE, 1),
(2052, 'Purpose of Dropout During Training', 'What does a Dropout layer (`p = 0.3`) do during neural network training vs inference?', 'It randomly zeroes 30% of neuron activations each training batch to prevent co-adaptation, and is disabled at inference.', 'MCQ_SINGLE', 'MEDIUM', 5, 'DataScience,DeepLearning,Quiz', TRUE, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), explanation=VALUES(explanation), question_type=VALUES(question_type), difficulty=VALUES(difficulty), marks=VALUES(marks), tags=VALUES(tags), is_active=TRUE;

INSERT INTO question_options (id, question_id, option_label, option_text, is_correct, order_index) VALUES
(6073, 2037, 'A', 'loc uses labels (inclusive slicing); iloc uses integer positions (exclusive stop)', TRUE, 1), (6074, 2037, 'B', 'iloc accepts string column names while loc only accepts integers', FALSE, 2), (6075, 2037, 'C', 'Both behave identically on sorted DataFrames', FALSE, 3), (6076, 2037, 'D', 'loc mutates the CSV file directly on disk', FALSE, 4),
(6077, 2038, 'A', 'df.dropna(how="any")', FALSE, 1), (6078, 2038, 'B', 'df.dropna(how="all")', TRUE, 2), (6079, 2038, 'C', 'df.fillna(0)', FALSE, 3), (6080, 2038, 'D', 'df.isna().sum()', FALSE, 4),
(6081, 2039, 'A', 'No, exact identical shapes are always mandatory', FALSE, 1), (6082, 2039, 'B', 'Yes, NumPy broadcasts the (3,) vector across all 4 rows automatically', TRUE, 2), (6083, 2039, 'C', 'Only if converted back to Python lists', FALSE, 3), (6084, 2039, 'D', 'It raises MemoryError', FALSE, 4),
(6085, 2040, 'A', 'Median is faster to compute than Mean on sorted data only', FALSE, 1), (6086, 2040, 'B', 'Extreme outliers inflate the Mean, while Median reflects the middle rank robustly', TRUE, 2), (6087, 2040, 'C', 'Mean cannot handle positive floating numbers', FALSE, 3), (6088, 2040, 'D', 'Median measures data variance directly', FALSE, 4),
(6089, 2041, 'A', 'The null hypothesis is 100% proven true', FALSE, 1), (6090, 2041, 'B', 'Reject the null hypothesis at alpha = 0.05 because p < 0.05', TRUE, 2), (6091, 2041, 'C', 'Fail to reject the null hypothesis', FALSE, 3), (6092, 2041, 'D', 'Sample size must be halved', FALSE, 4),
(6093, 2042, 'A', 'Type I Error (False Positive)', TRUE, 1), (6094, 2042, 'B', 'Type II Error (False Negative)', FALSE, 2), (6095, 2042, 'C', 'Underfitting Error', FALSE, 3), (6096, 2042, 'D', 'Zero-Variance Bias', FALSE, 4),
(6097, 2043, 'A', 'Label encoding uses less RAM so Linear Regression breaks', FALSE, 1), (6098, 2043, 'B', 'Label encoding introduces artificial numeric order/magnitude between unordered categories', TRUE, 2), (6099, 2043, 'C', 'One-Hot encoding sorts strings alphabetically', FALSE, 3), (6100, 2043, 'D', 'Linear Regression cannot accept 0s and 1s', FALSE, 4),
(6101, 2044, 'A', 'Fit StandardScaler on the full combined dataset before splitting', FALSE, 1), (6102, 2044, 'B', 'Fit and transform on X_train, then call transform() only on X_test', TRUE, 2), (6103, 2044, 'C', 'Fit separately on X_test to recompute test mean', FALSE, 3), (6104, 2044, 'D', 'Only scale the target column y', FALSE, 4),
(6105, 2045, 'A', 'High Bias (Underfitting)', FALSE, 1), (6106, 2045, 'B', 'High Variance (Overfitting)', TRUE, 2), (6107, 2045, 'C', 'Optimal Generalization', FALSE, 3), (6108, 2045, 'D', 'Vanishing Gradient', FALSE, 4),
(6109, 2046, 'A', 'L2 (Ridge)', FALSE, 1), (6110, 2046, 'B', 'L1 (Lasso)', TRUE, 2), (6111, 2046, 'C', 'Batch Normalization', FALSE, 3), (6112, 2046, 'D', 'Linear Normalization', FALSE, 4),
(6113, 2047, 'A', 'Specificity', FALSE, 1), (6114, 2047, 'B', 'Recall (Sensitivity)', TRUE, 2), (6115, 2047, 'C', 'Mean Squared Error', FALSE, 3), (6116, 2047, 'D', 'Silhouette Score', FALSE, 4),
(6117, 2048, 'A', 'Training a single very deep tree without pruning', FALSE, 1), (6118, 2048, 'B', 'Bagging parallel trees built on bootstrap samples and random feature subsets', TRUE, 2), (6119, 2048, 'C', 'Using only linear activation functions', FALSE, 3), (6120, 2048, 'D', 'Dropping all categorical columns before training', FALSE, 4),
(6121, 2049, 'A', 'Confusion Matrix', FALSE, 1), (6122, 2049, 'B', 'Elbow Method (WCSS vs K)', TRUE, 2), (6123, 2049, 'C', 'ROC-AUC Curve', FALSE, 3), (6124, 2049, 'D', 'R-Squared', FALSE, 4),
(6125, 2050, 'A', '1, 1, 3', FALSE, 1), (6126, 2050, 'B', '1, 2, 3', FALSE, 2), (6127, 2050, 'C', '1, 1, 2', TRUE, 3), (6128, 2050, 'D', '2, 2, 3', FALSE, 4),
(6129, 2051, 'A', 'ReLU outputs strictly between 0 and 1', FALSE, 1), (6130, 2051, 'B', 'ReLU keeps gradient = 1 for x > 0, mitigating vanishing gradients', TRUE, 2), (6131, 2051, 'C', 'ReLU removes the need for backpropagation', FALSE, 3), (6132, 2051, 'D', 'Sigmoid computes exponentially faster than max(0, x)', FALSE, 4),
(6133, 2052, 'A', 'Removes permanent neurons from disk after training', FALSE, 1), (6134, 2052, 'B', 'Randomly zeroes a fraction of activations during training to curb overfitting', TRUE, 2), (6135, 2052, 'C', 'Doubles learning rate on every epoch', FALSE, 3), (6136, 2052, 'D', 'Increases dataset size automatically', FALSE, 4)
ON DUPLICATE KEY UPDATE option_label=VALUES(option_label), option_text=VALUES(option_text), is_correct=VALUES(is_correct);

INSERT IGNORE INTO assignment_questions (section_id, question_id, order_index) VALUES
(1101, 2031, 1), (1101, 2032, 2), (1101, 2033, 3), (1101, 2034, 4), (1101, 2035, 5), (1101, 2036, 6),
(1102, 2037, 1), (1102, 2038, 2), (1102, 2039, 3), (1102, 2040, 4), (1102, 2041, 5), (1102, 2042, 6), (1102, 2043, 7), (1102, 2044, 8),
(1103, 2045, 1), (1103, 2046, 2), (1103, 2047, 3), (1103, 2048, 4), (1103, 2049, 5), (1103, 2050, 6), (1103, 2051, 7), (1103, 2052, 8);

-- =============================================================================
-- PART F: ADD TIMED MOCK TESTS FOR DATA SCIENCE & JAVA INTERVIEW PREP
-- =============================================================================
INSERT INTO tests (id, title, description, duration_minutes, total_marks, passing_percentage, is_published, is_deleted) VALUES
(2, 'Data Science, Python & ML Readiness Test 2026', 'Timed 35-minute assessment testing Python Data Science math, Pandas, Statistics, SQL Analytics, and Machine Learning fundamentals.', 35, 75, 50, TRUE, FALSE),
(3, 'Core Java, Collections & Enterprise Placement Mock Test', 'Timed 45-minute mock test covering Java OOP, Collections, Streams, Concurrency, JDBC, and coding problem solving.', 45, 80, 50, TRUE, FALSE)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), duration_minutes=VALUES(duration_minutes), total_marks=VALUES(total_marks), is_published=TRUE, is_deleted=FALSE;

INSERT INTO test_sections (id, test_id, title, order_index) VALUES
(3, 2, 'Section A: Data Science, Pandas, Stats & ML MCQs', 1),
(4, 2, 'Section B: Python Analytics Coding Challenge', 2),
(5, 3, 'Section A: Core Java, Collections & Design Patterns MCQs', 1),
(6, 3, 'Section B: Java Coding Scenario', 2)
ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO test_questions (id, test_section_id, question_id, question_version_id, marks, order_index) VALUES
(4, 3, 2037, 1, 5, 1),
(5, 3, 2040, 1, 5, 2),
(6, 3, 2041, 1, 5, 3),
(7, 3, 2044, 1, 5, 4),
(8, 3, 2045, 1, 5, 5),
(9, 3, 2047, 1, 5, 6),
(10, 3, 2050, 1, 5, 7),
(11, 3, 2051, 1, 5, 8),
(12, 4, 2031, 1, 15, 1),
(13, 4, 2035, 1, 20, 2),
(14, 5, 1101, 1, 5, 1),
(15, 5, 1107, 1, 5, 2),
(16, 5, 2002, 1, 5, 3),
(17, 5, 2005, 1, 5, 4),
(18, 5, 2009, 1, 5, 5),
(19, 5, 2013, 1, 5, 6),
(20, 5, 2016, 1, 5, 7),
(21, 5, 2017, 1, 5, 8),
(22, 6, 2019, 1, 20, 1),
(23, 6, 2021, 1, 20, 2)
ON DUPLICATE KEY UPDATE marks=VALUES(marks), question_id=VALUES(question_id);

SET FOREIGN_KEY_CHECKS = 1;
