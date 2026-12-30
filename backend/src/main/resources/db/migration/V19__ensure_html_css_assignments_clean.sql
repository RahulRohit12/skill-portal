-- SKILL PORTAL V19: Guarantee HTML (id=5) and CSS (id=6) assignment titles and clean HTML/CSS-only sections
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

UPDATE assignments
SET title = 'HTML',
    description = 'Interactive HTML5 Web Lab: build semantic layouts, forms, tables, and accessible web pages with live browser preview.',
    difficulty = 'EASY',
    total_marks = 60,
    is_published = TRUE,
    is_deleted = FALSE
WHERE id = 5;

UPDATE assignments
SET title = 'CSS',
    description = 'Interactive CSS3 Styling Lab: style cards, Flexbox navbars, CSS Grid dashboards, and hover animations with live browser preview.',
    difficulty = 'MEDIUM',
    total_marks = 60,
    is_published = TRUE,
    is_deleted = FALSE
WHERE id = 6;

-- Remove any legacy non-HTML/CSS Java placeholder sections or questions linked inside HTML (5) or CSS (6)
DELETE aq
FROM assignment_questions aq
JOIN assignment_sections s ON aq.section_id = s.id
WHERE s.assignment_id IN (5, 6)
  AND aq.question_id BETWEEN 100 AND 699;

DELETE FROM assignment_sections
WHERE assignment_id IN (5, 6)
  AND id NOT IN (51, 52, 53, 61, 62, 63)
  AND topic_name IN ('Data Types', 'If Else & Conditionals', 'Loops & Iterations', 'Array');

SET FOREIGN_KEY_CHECKS = 1;
