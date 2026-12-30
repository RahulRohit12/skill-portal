-- SKILL PORTAL V24: Expand avatar_url to MEDIUMTEXT for crisp uploaded portrait photos
SET NAMES utf8mb4;
ALTER TABLE students MODIFY COLUMN avatar_url MEDIUMTEXT;
