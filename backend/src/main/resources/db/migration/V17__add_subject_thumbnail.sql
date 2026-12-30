-- SKILL PORTAL V17: Add visual Cover Page (thumbnail_url) support to Subject / Course cards

SET NAMES utf8mb4;

ALTER TABLE subjects
    ADD COLUMN thumbnail_url MEDIUMTEXT NULL AFTER description;

UPDATE subjects
SET thumbnail_url = CASE
    WHEN id = 1 THEN '/covers/java-core.jpg'
    WHEN id = 2 THEN '/covers/mysql-db.jpg'
    WHEN id = 3 THEN '/covers/spring-boot.jpg'
    WHEN id = 4 THEN '/covers/react-frontend.jpg'
    WHEN id = 101 THEN '/covers/hibernate.jpg'
    WHEN id = 102 THEN '/covers/advanced-java.jpg'
    WHEN id = 103 THEN '/covers/html-css.jpg'
    WHEN id = 104 THEN '/covers/javascript.jpg'
    WHEN id = 105 THEN '/covers/dsa-algo.jpg'
    WHEN id = 106 THEN '/covers/live-recordings.jpg'
    WHEN id = 201 THEN '/covers/python-core.jpg'
    WHEN id = 202 THEN '/covers/mysql-db.jpg'
    WHEN id = 203 THEN '/covers/django-python.jpg'
    WHEN id = 204 THEN '/covers/react-frontend.jpg'
    WHEN id = 301 THEN '/covers/python-core.jpg'
    WHEN id = 302 THEN '/covers/data-science.jpg'
    WHEN id = 303 THEN '/covers/mysql-db.jpg'
    WHEN id = 304 THEN '/covers/machine-learning.jpg'
    ELSE '/covers/java-core.jpg'
END
WHERE thumbnail_url IS NULL;
