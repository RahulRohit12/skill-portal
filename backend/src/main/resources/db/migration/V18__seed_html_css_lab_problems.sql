-- SKILL PORTAL V18: Seed HTML5 & CSS3 Web Lab Problem Statements, Starter Files, and Validation Checks

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Ensure Assignments 5 (HTML) and 6 (CSS) exist cleanly
INSERT INTO assignments (id, title, description, difficulty, total_marks, time_limit_minutes, is_published) VALUES
(5, 'HTML', 'Interactive HTML5 Web Lab: build semantic layouts, forms, tables, and accessible web pages with live browser preview.', 'EASY', 60, 0, TRUE),
(6, 'CSS', 'Interactive CSS3 Styling Lab: style cards, Flexbox navbars, CSS Grid dashboards, and hover animations with live browser preview.', 'MEDIUM', 60, 0, TRUE)
ON DUPLICATE KEY UPDATE description = VALUES(description), is_published = TRUE;

-- HTML Sections (Assignment 5)
INSERT INTO assignment_sections (id, assignment_id, section_number, topic_name, title, description, order_index) VALUES
(51, 5, 1, 'HTML5 Structure', 'Semantic Page Layout', 'Build clean semantic HTML5 pages using header, nav, main, section, and footer tags.', 1),
(52, 5, 2, 'Forms & Tables', 'Forms, Inputs & Data Tables', 'Create accessible forms with validation attributes and structured data tables.', 2),
(53, 5, 3, 'Media & Links', 'Navigation, Lists & Media Cards', 'Combine lists, hyperlinks, images with alt attributes, and call-to-action cards.', 3)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description);

-- CSS Sections (Assignment 6)
INSERT INTO assignment_sections (id, assignment_id, section_number, topic_name, title, description, order_index) VALUES
(61, 6, 1, 'Box Model & Typography', 'Styled Profile & Hero Cards', 'Master padding, margin, borders, border-radius, gradients, and font styling.', 1),
(62, 6, 2, 'Flexbox Layout', 'Navbar & Responsive Card Row', 'Align navigation menus and multi-card pricing layouts cleanly using CSS Flexbox.', 2),
(63, 6, 3, 'CSS Grid & Animations', 'Dashboard Grid & Hover Effects', 'Build 2D dashboard grids with CSS Grid and smooth hover/transition states.', 3)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description);

-- HTML & CSS Lab Questions (701..706 for HTML, 711..716 for CSS)
INSERT INTO questions (id, title, description, question_type, difficulty, marks, tags, is_active, current_version) VALUES
(701, 'HTML Lab 1: Semantic Developer Portfolio Skeleton',
 'Build a clean semantic HTML5 page containing:\n1. A <header> with an <h1> displaying your portfolio name.\n2. A <nav> with at least two <a> navigation links.\n3. A <main> section containing an <article> or <section> with a short bio <p>.\n4. A <footer> with copyright text.',
 'CODING', 'EASY', 10, 'HTML,WebLab', TRUE, 1),

(702, 'HTML Lab 2: Course Overview Article Page',
 'Create an informative HTML5 article page for "Java Full Stack":\n1. Include a <main> wrapper and an <article> element.\n2. Add an <h1> title and at least two <h2> subheadings.\n3. Add an unordered list (<ul> with >= 3 <li> items) listing core topics.',
 'CODING', 'EASY', 10, 'HTML,WebLab', TRUE, 1),

(703, 'HTML Lab 3: Student Registration Form',
 'Create an accessible Student Registration <form>:\n1. Include a <label> and <input type="text" required> for Full Name.\n2. Include an <input type="email" required> for Email Address.\n3. Include a <select> dropdown with at least 2 <option> domain choices.\n4. Add a <button type="submit">Register Now</button>.',
 'CODING', 'MEDIUM', 10, 'HTML,Forms,WebLab', TRUE, 1),

(704, 'HTML Lab 4: Student Marks Comparison Table',
 'Build a structured HTML <table> displaying student marks:\n1. Include a <thead> row with <th> headers (Name, Subject, Score).\n2. Include a <tbody> with at least 2 <tr> data rows using <td> cells.\n3. Add a <caption> describing the table.',
 'CODING', 'MEDIUM', 10, 'HTML,Tables,WebLab', TRUE, 1),

(705, 'HTML Lab 5: Structured Navigation Bar & Roadmap',
 'Build a Learning Roadmap page:\n1. Create a <nav> containing an unordered list <ul> with 3 navigation links (<a>).\n2. Add an ordered list <ol> with at least 3 sequential learning steps.',
 'CODING', 'EASY', 10, 'HTML,WebLab', TRUE, 1),

(706, 'HTML Lab 6: Accessible Feature Card with Media',
 'Create a clean feature showcase card:\n1. Wrap content inside a <section> or <figure>.\n2. Include an <img> tag with non-empty src and descriptive alt attribute.\n3. Add a heading (<h2> or <h3>), description (<p>), and action link (<a href="...">).',
 'CODING', 'EASY', 10, 'HTML,WebLab', TRUE, 1),

(711, 'CSS Lab 1: Styled Profile Card (Box Model)',
 'Design a clean Profile Card using CSS Box Model rules:\n1. Style `.profile-card` with `padding`, `border-radius`, and a `background` or `background-color`.\n2. Add a subtle `box-shadow` and `max-width` or `width`.\n3. Center or space headings neatly inside the card.',
 'CODING', 'EASY', 10, 'CSS,WebLab', TRUE, 1),

(712, 'CSS Lab 2: Gradient Hero Banner & Typography',
 'Create a vibrant Hero Banner:\n1. Apply a `linear-gradient(...)` background on `.hero`.\n2. Set crisp `color`, `padding`, and `text-align: center`.\n3. Style `.hero h1` with custom `font-size` and `letter-spacing` or `margin-bottom`.',
 'CODING', 'EASY', 10, 'CSS,WebLab', TRUE, 1),

(713, 'CSS Lab 3: Responsive Flexbox Navbar',
 'Build a modern horizontal navigation bar using Flexbox:\n1. Set `display: flex` on `.navbar`.\n2. Align items cleanly with `justify-content: space-between` and `align-items: center`.\n3. Give `.nav-links` `display: flex` and a `gap`.',
 'CODING', 'MEDIUM', 10, 'CSS,Flexbox,WebLab', TRUE, 1),

(714, 'CSS Lab 4: 3-Column Flexbox Pricing Cards',
 'Build a 3-card row using Flexbox:\n1. Set `.pricing-row` to `display: flex`, `gap`, and `flex-wrap: wrap`.\n2. Style `.card` children with `flex: 1` (or min-width), `padding`, and `border-radius`.',
 'CODING', 'MEDIUM', 10, 'CSS,Flexbox,WebLab', TRUE, 1),

(715, 'CSS Lab 5: Responsive CSS Grid Dashboard',
 'Build a multi-card Dashboard layout using CSS Grid:\n1. Set `.grid-board` to `display: grid`.\n2. Define columns using `grid-template-columns` and spacing with `gap`.\n3. Style `.tile` cards with `padding` and `border-radius`.',
 'CODING', 'HARD', 10, 'CSS,Grid,WebLab', TRUE, 1),

(716, 'CSS Lab 6: Interactive Hover Button & Badge',
 'Create an interactive CTA Button & Status Pill:\n1. Style `.cta-btn` with `padding`, `border-radius`, `cursor: pointer`, and `transition`.\n2. Add a `.cta-btn:hover` rule that changes background color or applies `transform`.',
 'CODING', 'MEDIUM', 10, 'CSS,Animations,WebLab', TRUE, 1)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description);

-- Coding Problem Templates (HTML in starter_code_java / CSS in starter_code_js for dual HTML+CSS editor)
INSERT INTO coding_problems (id, question_id, problem_statement, input_format, output_format, constraints, starter_code_java, starter_code_python, starter_code_js, time_limit_ms, memory_limit_mb) VALUES
(701, 701,
 'Build a clean semantic HTML5 page containing <header> (with <h1>), <nav> (with at least two <a> links), <main> (with <section> and <p>), and <footer>.',
 'Write semantic HTML5 markup in index.html', 'Live rendered semantic portfolio layout', 'HTML5 Semantic Tags: header, nav, main, footer',
 '<header>\n  <h1>Aarav Verma — Full Stack Developer</h1>\n  <nav>\n    <a href="#about">About</a>\n    <a href="#projects">Projects</a>\n  </nav>\n</header>\n\n<main>\n  <section id="about">\n    <h2>About Me</h2>\n    <p>Passionate Java and React developer building scalable web apps.</p>\n  </section>\n</main>\n\n<footer>\n  <p>&copy; 2026 SkillX Academy</p>\n</footer>',
 '',
 'body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #f8fafc; color: #0f172a; }\nheader { background: #0f172a; color: white; padding: 18px 24px; border-radius: 12px; }\nnav a { color: #38bdf8; margin-right: 16px; text-decoration: none; font-weight: 600; }\nmain { margin: 20px 0; background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }\nfooter { font-size: 13px; color: #64748b; }',
 2000, 256),

(702, 702,
 'Create an HTML5 article page with <main>, <article>, <h1>, at least two <h2> tags, and a <ul> list with 3+ <li> items.',
 'Write semantic HTML5 article markup', 'Structured article layout with headings and list', 'Required: main, article, h1, h2 (x2), ul > li (x3)',
 '<main>\n  <article>\n    <h1>Mastering Java Full Stack</h1>\n    <p>Learn backend microservices and modern frontend development.</p>\n\n    <h2>Core Curriculum</h2>\n    <ul>\n      <li>Core Java & Collections</li>\n      <li>Spring Boot & REST APIs</li>\n      <li>MySQL & React</li>\n    </ul>\n\n    <h2>Career Outcomes</h2>\n    <p>Build production full-stack projects ready for technical interviews.</p>\n  </article>\n</main>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 24px; background: #f1f5f9; color: #1e293b; }\narticle { max-width: 680px; background: #fff; padding: 24px; border-radius: 14px; box-shadow: 0 6px 20px rgba(15,23,42,0.08); }\nh1 { color: #0284c7; margin-top: 0; }',
 2000, 256),

(703, 703,
 'Build an accessible Student Registration <form> containing Full Name (text, required), Email (email, required), Domain <select> with <option> tags, and a submit <button>.',
 'Write accessible HTML form controls', 'Interactive registration form in live preview', 'Required: form, label, input[required], select, option, button',
 '<main class="card">\n  <h2>Student Enrollment Form</h2>\n  <form>\n    <label for="name">Full Name</label>\n    <input id="name" type="text" placeholder="Enter your name" required />\n\n    <label for="email">Email Address</label>\n    <input id="email" type="email" placeholder="student@example.com" required />\n\n    <label for="domain">Select Domain</label>\n    <select id="domain">\n      <option value="java">Java Full Stack</option>\n      <option value="python">Python Full Stack</option>\n      <option value="ds">Data Science & AI</option>\n    </select>\n\n    <button type="submit">Register Now</button>\n  </form>\n</main>',
 '',
 'body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 24px; }\n.card { max-width: 420px; background: white; padding: 24px; border-radius: 14px; border: 1px solid #e2e8f0; }\nlabel { display: block; font-size: 13px; font-weight: 700; margin: 12px 0 4px; }\ninput, select { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; box-sizing: border-box; }\nbutton { margin-top: 16px; width: 100%; padding: 11px; background: #0284c7; color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }',
 2000, 256),

(704, 704,
 'Build a clean HTML <table> with <caption>, <thead> (with <th> headers), and <tbody> (with at least 2 <tr> data rows).',
 'Write HTML table structure', 'Formatted data table in live preview', 'Required: table, caption, thead, tbody, th, td',
 '<main>\n  <table>\n    <caption>Term Assessment Scoreboard</caption>\n    <thead>\n      <tr>\n        <th>Student Name</th>\n        <th>Track</th>\n        <th>Score</th>\n      </tr>\n    </thead>\n    <tbody>\n      <tr>\n        <td>Rahul Kumar</td>\n        <td>Java Full Stack</td>\n        <td>94 / 100</td>\n      </tr>\n      <tr>\n        <td>Meera Nair</td>\n        <td>Python Full Stack</td>\n        <td>91 / 100</td>\n      </tr>\n    </tbody>\n  </table>\n</main>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; }\ntable { width: 100%; border-collapse: collapse; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }\ncaption { font-weight: 800; margin-bottom: 10px; font-size: 16px; text-align: left; }\nth, td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; text-align: left; }\nth { background: #0f172a; color: white; font-size: 13px; }',
 2000, 256),

(705, 705,
 'Create a <nav> with an unordered list (<ul> of <a> links) and an <ol> roadmap listing at least 3 learning steps.',
 'Write HTML navigation and ordered lists', 'Rendered navbar + numbered roadmap', 'Required: nav, ul, a, ol, li',
 '<nav>\n  <ul>\n    <li><a href="#html">HTML5</a></li>\n    <li><a href="#css">CSS3</a></li>\n    <li><a href="#react">React</a></li>\n  </ul>\n</nav>\n\n<section>\n  <h2>Frontend Roadmap</h2>\n  <ol>\n    <li>Build Semantic HTML Layouts</li>\n    <li>Style with Flexbox and CSS Grid</li>\n    <li>Add JavaScript Interactivity</li>\n  </ol>\n</section>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; }\nnav ul { display: flex; gap: 18px; list-style: none; padding: 14px 20px; background: #0f172a; border-radius: 10px; }\nnav a { color: #38bdf8; text-decoration: none; font-weight: 700; }',
 2000, 256),

(706, 706,
 'Create an accessible Showcase Card using <section> or <figure>, an <img> with non-empty alt text, a heading, a paragraph, and an <a> button.',
 'Write accessible media card markup', 'Rendered image showcase card', 'Required: img[alt], h2/h3, p, a',
 '<section class="showcase">\n  <img src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600" alt="Developer coding laptop workstation" />\n  <div class="info">\n    <h2>Full Stack Engineering Lab</h2>\n    <p>Build responsive websites with HTML5 semantics, modern CSS layouts, and Java backends.</p>\n    <a href="#start">Start Learning</a>\n  </div>\n</section>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 24px; background: #f1f5f9; }\n.showcase { max-width: 360px; background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 8px 24px rgba(15,23,42,0.1); }\nimg { width: 100%; height: 180px; object-fit: cover; display: block; }\n.info { padding: 18px; }\na { display: inline-block; margin-top: 8px; padding: 8px 16px; background: #0284c7; color: white; border-radius: 8px; text-decoration: none; font-weight: 700; }',
 2000, 256),

(711, 711,
 'Style `.profile-card` using Box Model properties: `padding`, `border-radius`, `background` (or `background-color`), and `box-shadow`.',
 'Edit styles.css to style the profile card', 'Clean elevated profile card in live preview', 'Required CSS: padding, border-radius, box-shadow',
 '<div class="profile-card">\n  <div class="avatar">SK</div>\n  <h2>Shiva Kumar</h2>\n  <p class="role">Java Full Stack Trainee</p>\n  <p>Building Spring Boot APIs and clean React interfaces.</p>\n</div>',
 '',
 'body {\n  font-family: system-ui, sans-serif;\n  background: #f1f5f9;\n  padding: 32px;\n}\n\n.profile-card {\n  max-width: 340px;\n  margin: 0 auto;\n  background: #ffffff;\n  padding: 24px;\n  border-radius: 16px;\n  border: 1px solid #e2e8f0;\n  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.1);\n  text-align: center;\n}\n\n.avatar {\n  width: 60px;\n  height: 60px;\n  margin: 0 auto 12px;\n  border-radius: 50%;\n  background: #0284c7;\n  color: white;\n  font-weight: 800;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.role {\n  color: #0284c7;\n  font-weight: 700;\n  margin: 4px 0 10px;\n}',
 2000, 256),

(712, 712,
 'Style `.hero` with a `linear-gradient(...)` background, `padding`, crisp text `color`, and `text-align: center`.',
 'Write gradient and typography CSS in styles.css', 'Centered gradient hero banner', 'Required CSS: linear-gradient, padding, text-align',
 '<section class="hero">\n  <h1>Launch Your Tech Career</h1>\n  <p>Master Java, Spring Boot, SQL, HTML5 & CSS3 with hands-on labs.</p>\n  <button class="btn">Explore Track</button>\n</section>',
 '',
 'body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }\n\n.hero {\n  background: linear-gradient(135deg, #0f172a, #0284c7);\n  color: #ffffff;\n  padding: 48px 28px;\n  border-radius: 18px;\n  text-align: center;\n}\n\n.hero h1 {\n  font-size: 28px;\n  margin: 0 0 10px;\n  letter-spacing: -0.02em;\n}\n\n.btn {\n  margin-top: 14px;\n  padding: 10px 22px;\n  border-radius: 999px;\n  border: none;\n  background: #38bdf8;\n  color: #0f172a;\n  font-weight: 800;\n}',
 2000, 256),

(713, 713,
 'Use CSS Flexbox (`display: flex`, `justify-content: space-between`, `align-items: center`, `gap`) to align `.navbar` and `.nav-links`.',
 'Style the navbar using Flexbox in styles.css', 'Single-row responsive Flexbox navigation bar', 'Required CSS: display: flex, justify-content, align-items',
 '<header class="navbar">\n  <div class="brand">SkillX</div>\n  <nav class="nav-links">\n    <a href="#courses">Courses</a>\n    <a href="#labs">Labs</a>\n    <a href="#jobs">Jobs</a>\n  </nav>\n</header>',
 '',
 'body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }\n\n.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #0f172a;\n  color: white;\n  padding: 14px 24px;\n  border-radius: 12px;\n}\n\n.brand { font-weight: 900; font-size: 18px; color: #38bdf8; }\n\n.nav-links {\n  display: flex;\n  gap: 20px;\n}\n\n.nav-links a {\n  color: #e2e8f0;\n  text-decoration: none;\n  font-weight: 600;\n}',
 2000, 256),

(714, 714,
 'Build a 3-Card Pricing Row using Flexbox (`display: flex`, `gap`, `flex-wrap: wrap`) on `.pricing-row` and `flex: 1` on `.card`.',
 'Style `.pricing-row` and `.card` in styles.css', 'Aligned 3-column pricing card row', 'Required CSS: display: flex, gap, flex-wrap',
 '<section class="pricing-row">\n  <div class="card"><h3>Starter</h3><p class="price">Free</p><p>Core HTML & CSS</p></div>\n  <div class="card featured"><h3>Pro Track</h3><p class="price">Java + React</p><p>Full Stack Labs</p></div>\n  <div class="card"><h3>Placement</h3><p class="price">100% Prep</p><p>DSA + Mock Tests</p></div>\n</section>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 24px; background: #f1f5f9; }\n\n.pricing-row {\n  display: flex;\n  gap: 16px;\n  flex-wrap: wrap;\n}\n\n.card {\n  flex: 1;\n  min-width: 180px;\n  background: white;\n  padding: 20px;\n  border-radius: 14px;\n  border: 1px solid #cbd5e1;\n}\n\n.featured {\n  border: 2px solid #0284c7;\n  background: #f0f9ff;\n}\n\n.price { font-size: 18px; font-weight: 800; color: #0284c7; }',
 2000, 256),

(715, 715,
 'Arrange dashboard `.tile` cards using CSS Grid (`display: grid`, `grid-template-columns`, `gap`).',
 'Configure CSS Grid layout in styles.css', 'Responsive multi-column CSS Grid dashboard', 'Required CSS: display: grid, grid-template-columns, gap',
 '<div class="grid-board">\n  <div class="tile"><h4>Courses</h4><p>10 Active</p></div>\n  <div class="tile"><h4>Attendance</h4><p>92%</p></div>\n  <div class="tile"><h4>Solved</h4><p>48 Labs</p></div>\n  <div class="tile"><h4>Rank</h4><p>#4 Batch</p></div>\n</div>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 24px; background: #0f172a; color: white; }\n\n.grid-board {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}\n\n.tile {\n  background: #1e293b;\n  padding: 20px;\n  border-radius: 14px;\n  border: 1px solid #334155;\n}\n\n.tile p { font-size: 20px; font-weight: 800; color: #38bdf8; margin: 6px 0 0; }',
 2000, 256),

(716, 716,
 'Style `.cta-btn` with smooth `transition`, `border-radius`, `cursor: pointer`, and add a `.cta-btn:hover` transformation.',
 'Write button hover & transition styles in styles.css', 'Interactive button with hover animation', 'Required CSS: transition, :hover, border-radius',
 '<div class="center">\n  <button class="cta-btn">Submit Assignment</button>\n</div>',
 '',
 'body { font-family: system-ui, sans-serif; padding: 48px; background: #f8fafc; }\n.center { text-align: center; }\n\n.cta-btn {\n  padding: 14px 28px;\n  border: none;\n  border-radius: 12px;\n  background: #0284c7;\n  color: white;\n  font-weight: 800;\n  font-size: 15px;\n  cursor: pointer;\n  transition: transform 0.2s ease, background 0.2s ease;\n}\n\n.cta-btn:hover {\n  background: #0369a1;\n  transform: translateY(-2px);\n}',
 2000, 256)
ON DUPLICATE KEY UPDATE problem_statement = VALUES(problem_statement), starter_code_java = VALUES(starter_code_java), starter_code_js = VALUES(starter_code_js);

-- Validation Rules stored as Test Cases (HTML tags / CSS properties checked by live Web Lab evaluator)
INSERT INTO test_cases (id, coding_problem_id, input_data, expected_output, is_hidden, order_index) VALUES
(1701, 701, 'tags:header,nav,main,footer,h1', 'Semantic landmarks present', FALSE, 1),
(1702, 701, 'minCount:a=2', 'At least 2 navigation links', FALSE, 2),
(1703, 702, 'tags:main,article,h1,ul', 'Article and list tags present', FALSE, 1),
(1704, 702, 'minCount:h2=2,li=3', 'Two h2 headings & 3 list items', FALSE, 2),
(1705, 703, 'tags:form,label,input,select,option,button', 'All form controls present', FALSE, 1),
(1706, 703, 'contains:required', 'Required validation enabled', FALSE, 2),
(1707, 704, 'tags:table,caption,thead,tbody,th,td', 'Complete semantic table tags', FALSE, 1),
(1708, 704, 'minCount:tr=3', 'Header + at least 2 body rows', FALSE, 2),
(1709, 705, 'tags:nav,ul,a,ol,li', 'Navigation & ordered roadmap present', FALSE, 1),
(1710, 705, 'minCount:li=4', 'Links and roadmap steps included', FALSE, 2),
(1711, 706, 'tags:img,p,a', 'Image, text & CTA link present', FALSE, 1),
(1712, 706, 'contains:alt=', 'Image alt attribute present', FALSE, 2),
(1713, 711, 'css:padding,border-radius,box-shadow', 'Box model & elevation rules present', FALSE, 1),
(1714, 712, 'css:linear-gradient,padding,text-align', 'Gradient banner & typography rules present', FALSE, 1),
(1715, 713, 'css:display: flex,justify-content,align-items', 'Flexbox navbar alignment rules present', FALSE, 1),
(1716, 714, 'css:display: flex,gap,flex-wrap', 'Flexbox responsive card row rules present', FALSE, 1),
(1717, 715, 'css:display: grid,grid-template-columns,gap', 'CSS Grid layout rules present', FALSE, 1),
(1718, 716, 'css:transition,:hover,border-radius', 'Hover animation & transition present', FALSE, 1)
ON DUPLICATE KEY UPDATE input_data = VALUES(input_data), expected_output = VALUES(expected_output);

-- Link HTML questions to Sections 51-53
INSERT IGNORE INTO assignment_questions (section_id, question_id, order_index) VALUES
(51, 701, 1), (51, 702, 2),
(52, 703, 1), (52, 704, 2),
(53, 705, 1), (53, 706, 2);

-- Link CSS questions to Sections 61-63
INSERT IGNORE INTO assignment_questions (section_id, question_id, order_index) VALUES
(61, 711, 1), (61, 712, 2),
(62, 713, 1), (62, 714, 2),
(63, 715, 1), (63, 716, 2);

SET FOREIGN_KEY_CHECKS = 1;
